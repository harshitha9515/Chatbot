/**
 * Multilingual language detection for PolyMind AI.
 *
 * Combines two signals:
 *  1. Unicode script ranges (Telugu, Tamil, Devanagari, Kana…)
 *  2. Transliteration keyword hits for Indian languages written in
 *     Latin script (e.g. "Hi ra, weather enti today?" → Telugu + English)
 *
 * Returns the dominant language plus mixed-language metadata.
 */

export interface DetectionResult {
  /** Primary detected language code (e.g. "te", "en", "hi") */
  language: string
  /** Display name of the dominant language */
  languageName: string
  /** Whether the text mixes another script/language with the dominant one */
  mixed: boolean
  /** Secondary language code when mixed, else the primary code */
  secondaryLanguage?: string
  /** Confidence 0..1 */
  confidence: number
}

interface ScriptRule {
  code: string
  name: string
  ranges: [number, number][]
}

const SCRIPT_RULES: ScriptRule[] = [
  { code: 'te', name: 'Telugu', ranges: [[0x0c00, 0x0c7f]] },
  { code: 'hi', name: 'Hindi', ranges: [[0x0900, 0x097f]] },
  { code: 'mr', name: 'Marathi', ranges: [[0x0900, 0x097f], [0xa800, 0xa82f]] },
  { code: 'ta', name: 'Tamil', ranges: [[0x0b80, 0x0bff]] },
  { code: 'kn', name: 'Kannada', ranges: [[0x0c80, 0x0cff]] },
  { code: 'ml', name: 'Malayalam', ranges: [[0x0d00, 0x0d7f]] },
  { code: 'bn', name: 'Bengali', ranges: [[0x0980, 0x09ff]] },
  { code: 'ur', name: 'Urdu', ranges: [[0x0600, 0x06ff], [0x0750, 0x077f], [0x08a0, 0x08ff]] },
  { code: 'ar', name: 'Arabic', ranges: [[0x0600, 0x06ff], [0x0750, 0x077f], [0x08a0, 0x08ff]] },
  { code: 'ru', name: 'Russian', ranges: [[0x0400, 0x04ff]] },
  { code: 'el', name: 'Greek', ranges: [[0x0370, 0x03ff]] },
  { code: 'th', name: 'Thai', ranges: [[0x0e00, 0x0e7f]] },
  { code: 'zh', name: 'Chinese', ranges: [[0x4e00, 0x9fff]] },
  { code: 'ja', name: 'Japanese', ranges: [[0x3040, 0x309f], [0x30a0, 0x30ff]] },
  { code: 'ko', name: 'Korean', ranges: [[0xac00, 0xd7af], [0x1100, 0x11ff]] },
  { code: 'es', name: 'Spanish', ranges: [[0x00c0, 0x00ff], [0x0100, 0x017f]] },
]

const LATIN_RANGE: [number, number] = [0x0041, 0x024f]

/* ------------------------------------------------------------------ */
/* Transliteration keyword tables (Latin-script Indian languages)     */
/* strong = unambiguous even as a single token                        */
/* ------------------------------------------------------------------ */

type Keyword = { word: string; strong?: boolean }

const TRANSLIT_KEYWORDS: Record<string, Keyword[]> = {
  te: [
    { word: 'nuvvu' }, { word: 'nuv' }, { word: 'nee' }, { word: 'naa' },
    { word: 'miru' }, { word: 'meeru' }, { word: 'miku' }, { word: 'mee' },
    { word: 'ela' }, { word: 'elaagu' }, { word: 'enti' }, { word: 'enka' },
    { word: 'undi' }, { word: 'unna' }, { word: 'unnaru' }, { word: 'unnaanu' },
    { word: 'chesi' }, { word: 'chesina' }, { word: 'cheyali' }, { word: 'cheyochu' },
    { word: 'kavali' }, { word: 'kavalo' }, { word: 'kavacha' },
    { word: 'evaru' }, { word: 'evariki' }, { word: 'ekkada' }, { word: 'eppudu' },
    { word: 'enduku' }, { word: 'bagundi' }, { word: 'baga' }, { word: 'chala' },
    { word: 'velli' }, { word: 'vacha' }, { word: 'vachindi' }, { word: 'ichha' },
    { word: 'chudu' }, { word: 'tappu' }, { word: 'ardham' }, { word: 'telusa' },
    { word: 'teliyadu' }, { word: 'gurinchi' }, { word: 'naku' }, { word: 'mana' },
    { word: 'maku' }, { word: 'sari' }, { word: 'em' }, { word: 'emo' },
    { word: 'undh' }, { word: 'annam' }, { word: 'vuntunnanu' },
    { word: 'ra', strong: true }, { word: 'raa' }, { word: 'ayya' },
    { word: 'nanna' }, { word: 'amma' }, { word: 'tammudu' }, { word: 'akka' },
    { word: 'anna' }, { word: 'dengu' },
  ],
  ta: [
    { word: 'vanakkam', strong: true }, { word: 'vanakam', strong: true },
    { word: 'enga' }, { word: 'enna' }, { word: 'ennadi' }, { word: 'eppadi' },
    { word: 'eppovum' }, { word: 'podu' }, { word: 'poda' }, { word: 'irukka' },
    { word: 'irukkaa' }, { word: 'nala' }, { word: 'nallar' }, { word: 'nalla' },
    { word: 'unakku' }, { word: 'enakku' }, { word: 'ungalukku' },
    { word: 'sari' }, { word: 'romba' }, { word: 'konjam' }, { word: 'pothu' },
    { word: 'veendum' }, { word: 'poyi' }, { word: 'varalaam' }, { word: 'edhuku' },
    { word: 'yaen' }, { word: 'periya' }, { word: 'china' }, { word: 'machi' },
    { word: 'nanba' }, { word: 'da', strong: true }, { word: 'dai' },
  ],
  hi: [
    { word: 'kaise' }, { word: 'kaisa' }, { word: 'kya' }, { word: 'kab' },
    { word: 'kahan' }, { word: 'kaun' }, { word: 'kyu' }, { word: 'karna' },
    { word: 'karo' }, { word: 'chahiye' }, { word: 'bahut' }, { word: 'bhai' },
    { word: 'behen' }, { word: 'namaste', strong: true }, { word: 'aap' },
    { word: 'apka' }, { word: 'hai' }, { word: 'hain' }, { word: 'hoon' },
    { word: 'nahi' }, { word: 'acha' }, { word: 'accha' }, { word: 'shukriya', strong: true },
  ],
  kn: [
    { word: 'hegiddira' }, { word: 'hegidira' }, { word: 'yavagala' }, { word: 'yaaru' },
    { word: 'yaake' }, { word: 'sari' }, { word: 'illa' }, { word: 'beku' },
    { word: 'bega' }, { word: 'swalpa' }, { word: 'nanna' }, { word: 'ninna' },
    { word: 'nanu' }, { word: 'ninu' }, { word: 'avane' }, { word: 'adde' },
    { word: 'hodare' }, { word: 'bandre' }, { word: 'namaskara', strong: true },
    { word: 'kelsa' }, { word: 'kaay' }, { word: 'dhanyavaadagalu', strong: true },
  ],
  ml: [
    { word: 'sugamano' }, { word: 'ningal' }, { word: 'ennikku' }, { word: 'ninakku' },
    { word: 'aane' }, { word: 'alle' }, { word: 'illa' }, { word: 'venam' },
    { word: 'venda' }, { word: 'poyi' }, { word: 'varam' }, { word: 'iythe' },
    { word: 'namaskaram', strong: true }, { word: 'nandri', strong: true },
    { word: 'engane' }, { word: 'enthu' }, { word: 'ennu' },
  ],
  bn: [
    { word: 'kemon' }, { word: 'kora' }, { word: 'bolo' }, { word: 'jabo' },
    { word: 'bondhu' }, { word: 'naki' }, { word: 'ejonke' }, { word: 'bhalo' },
    { word: 'nomoskar', strong: true }, { word: 'dhanyobad', strong: true },
    { word: 'achha' }, { word: 'thik' }, { word: 'jani' },
  ],
  mr: [
    { word: 'kasa' }, { word: 'ahe' }, { word: 'tumhi' }, { word: 'mala' },
    { word: 'sanga' }, { word: 'kiva' }, { word: 'ani' }, { word: 'pan' },
    { word: 'kela' }, { word: 'kay' }, { word: 'kuthe' }, { word: 'kasala' },
    { word: 'aahe' }, { word: 'chala' }, { word: 'namaskar', strong: true },
    { word: 'mhanta' }, { word: 'bhet' }, { word: 'kashi' },
  ],
  ur: [
    { word: 'kaise' }, { word: 'kya' }, { word: 'aap' }, { word: 'hai' },
    { word: 'mein' }, { word: 'hain' }, { word: 'salam', strong: true },
    { word: 'shukriya', strong: true }, { word: 'karna' },
  ],
}

/** Devanagari word lists to disambiguate Hindi vs Marathi. */
const DEVANAGARI_WORDS: Record<string, string[]> = {
  hi: ['आप', 'कैसे', 'हैं', 'है', 'मैं', 'हूँ', 'क्या', 'नहीं', 'बहुत', 'चाहिए', 'करना', 'करो', 'कब', 'कहाँ', 'कौन', 'अच्छा', 'धन्यवाद', 'हाँ', 'यह', 'वह'],
  mr: ['तुम्ही', 'कसे', 'आहात', 'मी', 'आहे', 'करू', 'नका', 'पाहिजे', 'बोलू', 'कोण', 'हे', 'ते', 'धन्यवाद', 'नाही', 'काय', 'कुठे', 'कसा', 'होय'],
}

/* ------------------------------------------------------------------ */
/* Detection core                                                     */
/* ------------------------------------------------------------------ */

/** Count characters within any of the given ranges. */
function countInRanges(text: string, ranges: [number, number][]): number {
  let count = 0
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0
    if (ranges.some(([min, max]) => code >= min && code <= max)) count++
  }
  return count
}

/** Keep only letters (strip emoji, punctuation, whitespace, digits). */
function meaningfulChars(text: string): string {
  return text.replace(
    /[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\s\p{P}\p{S}\d]/gu,
    ''
  )
}

/** Split into lowercase words, stripping punctuation. */
function words(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z\u{0080}-\u{024F}\u{0900}-\u{09FF}\u{0B00}-\u{0D7F}\u{0600}-\u{06FF}]+/u)
    .filter(Boolean)
}

function countTranslit(text: string, lang: string): { hits: number; strong: boolean } {
  const list = TRANSLIT_KEYWORDS[lang] ?? []
  if (list.length === 0) return { hits: 0, strong: false }
  const tokens = words(text)
  let hits = 0
  let strong = false
  const seen = new Set<string>()
  for (const token of tokens) {
    if (seen.has(token)) continue
    for (const kw of list) {
      if (kw.word === token) {
        seen.add(token)
        hits++
        if (kw.strong) strong = true
        break
      }
    }
  }
  return { hits, strong }
}

function countDevanagariWords(text: string, lang: string): number {
  const list = DEVANAGARI_WORDS[lang] ?? []
  let hits = 0
  for (const w of list) {
    if (text.includes(w)) hits++
  }
  return hits
}

export function detectLanguage(text: string): DetectionResult {
  const cleaned = text.trim()
  if (!cleaned) {
    return { language: 'en', languageName: 'English', mixed: false, confidence: 0 }
  }

  const letters = meaningfulChars(cleaned)
  if (!letters) {
    return { language: 'en', languageName: 'English', mixed: false, confidence: 0 }
  }

  const latinCount = countInRanges(letters, [LATIN_RANGE])
  const lowerText = cleaned.toLowerCase()

  // 1) Script scores per language.
  const scriptScores = SCRIPT_RULES.map((rule) => ({
    rule,
    score: countInRanges(letters, rule.ranges),
  })).filter((s) => s.score > 0)

  // 2) Transliteration scores per Indian language.
  const translitScores = Object.keys(TRANSLIT_KEYWORDS)
    .map((code) => ({
      code,
      ...countTranslit(lowerText, code),
    }))
    .filter((s) => s.hits > 0)

  // 3) Devanagari word-level tiebreaker (Hindi vs Marathi).
  const devanagariHits: Record<string, number> = {
    hi: countDevanagariWords(cleaned, 'hi'),
    mr: countDevanagariWords(cleaned, 'mr'),
  }

  const totalLetters = letters.length
  const hasLatin = latinCount >= 2

  /* --- Case A: transliteration present → dominant Indian language --- */
  if (translitScores.length > 0) {
    const sorted = [...translitScores].sort((a, b) => b.hits - a.hits)
    const best = sorted[0]
    const canDominate = best.hits >= 2 || best.strong

    if (canDominate) {
      const meta = SCRIPT_RULES.find((r) => r.code === best.code)
      const mixed = hasLatin || scriptScores.length > 0
      return {
        language: best.code,
        languageName: meta?.name ?? best.code,
        mixed,
        secondaryLanguage: mixed ? 'en' : undefined,
        confidence: Math.min(1, 0.5 + best.hits * 0.15),
      }
    }
  }

  /* --- Case B: no transliteration, pure script detection --- */
  if (scriptScores.length === 0) {
    return { language: 'en', languageName: 'English', mixed: false, confidence: 1 }
  }

  const sortedScripts = [...scriptScores].sort((a, b) => b.score - a.score)
  let dominant = sortedScripts[0]

  // Hindi/Marathi Devanagari disambiguation.
  if ((dominant.rule.code === 'hi' || dominant.rule.code === 'mr') && dominant.rule.ranges.some(([min]) => min === 0x0900)) {
    if (devanagariHits.hi > 0 || devanagariHits.mr > 0) {
      const winner = devanagariHits.mr > devanagariHits.hi ? 'mr' : 'hi'
      const meta = SCRIPT_RULES.find((r) => r.code === winner)!
      dominant = { rule: meta, score: dominant.score }
    }
  }

  // Urdu/Arabic tie-break → prefer Urdu (priority supported language).
  const urduLike = sortedScripts.filter(
    (s) => s.rule.code === 'ur' || s.rule.code === 'ar'
  )
  if (urduLike.length > 1 && urduLike[0].score === urduLike[1].score) {
    dominant = { rule: SCRIPT_RULES.find((r) => r.code === 'ur')!, score: urduLike[0].score }
  }

  const dominantScore = dominant.score
  const confidence = Math.min(1, dominantScore / Math.max(totalLetters, 1) + 0.3)

  // Drop siblings that share the same script block (hi/mr, ur/ar) so they
  // don't get double-counted as a "secondary" language.
  const sharedGroups: Record<string, string[]> = {
    hi: ['mr'],
    mr: ['hi'],
    ur: ['ar'],
    ar: ['ur'],
  }
  const siblingsToDrop = sharedGroups[dominant.rule.code] ?? []
  const candidates = sortedScripts.filter((s) => !siblingsToDrop.includes(s.rule.code))

  const secondary = candidates[1]
  const mixed = hasLatin || (secondary ? secondary.score >= 3 : false)
  const secondaryLanguage = hasLatin
    ? 'en'
    : secondary?.rule.code ?? 'en'

  return {
    language: dominant.rule.code,
    languageName: dominant.rule.name,
    mixed,
    secondaryLanguage,
    confidence,
  }
}

/** Human readable label, e.g. "Telugu + English". */
export function describeLanguage(text: string): string {
  const det = detectLanguage(text)
  if (!det.mixed || !det.secondaryLanguage) return det.languageName
  const secondaryName =
    SCRIPT_RULES.find((r) => r.code === det.secondaryLanguage)?.name ?? 'English'
  return `${det.languageName} + ${secondaryName}`
}

export const LANGUAGE_META: Record<string, { name: string; native: string }> = {
  en: { name: 'English', native: 'English' },
  te: { name: 'Telugu', native: 'తెలుగు' },
  hi: { name: 'Hindi', native: 'हिंदी' },
  ta: { name: 'Tamil', native: 'தமிழ்' },
  kn: { name: 'Kannada', native: 'ಕನ್ನಡ' },
  ml: { name: 'Malayalam', native: 'മലയാളം' },
  bn: { name: 'Bengali', native: 'বাংলা' },
  mr: { name: 'Marathi', native: 'मराठी' },
  ur: { name: 'Urdu', native: 'اردو' },
  ar: { name: 'Arabic', native: 'العربية' },
  ru: { name: 'Russian', native: 'Русский' },
  es: { name: 'Spanish', native: 'Español' },
  fr: { name: 'French', native: 'Français' },
  de: { name: 'German', native: 'Deutsch' },
  zh: { name: 'Chinese', native: '中文' },
  ja: { name: 'Japanese', native: '日本語' },
  ko: { name: 'Korean', native: '한국어' },
}
