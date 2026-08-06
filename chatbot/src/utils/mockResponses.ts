/**
 * Mock response engine for PolyMind AI.
 *
 * Generates realistic multilingual, context-aware responses without a backend.
 * The return type mirrors what an API integration would later return, so the
 * frontend can be swapped to Gemini with minimal changes.
 */

import { detectLanguage, describeLanguage } from './detectLanguage'

export interface GeneratedResponse {
  content: string
  language: string
}

type Responder = (text: string, lang: string) => string

/* ------------------------------------------------------------------ */
/* Small intent classifiers                                            */
/* ------------------------------------------------------------------ */

const lower = (t: string) => t.toLowerCase().trim()

function includesAny(text: string, tokens: string[]): boolean {
  const t = lower(text)
  return tokens.some((tok) => t.includes(tok))
}

function isGreeting(text: string): boolean {
  const english = ['hello', 'hi', 'hey', 'good morning', 'good evening', 'good afternoon']
  const telugu = ['నమస్తే', 'నమస్కారం', 'ఏంటి', 'హాయ్', 'ఏమి చేస్తున్నావ్']
  const hindi = ['नमस्ते', 'नमस्कार', 'हैलो', 'कैसे हो']
  const tamil = ['வணக்கம்', 'ஹலோ', 'வணக்கம் எப்படி']
  const spanish = ['hola', 'cómo estás', 'como estas', 'qué tal', 'que tal', 'buenos días', 'buenas tardes']
  const mixed = ['ra', 'enti', 'raa', 'gaaru']
  return (
    includesAny(text, [...english, ...telugu, ...hindi, ...tamil, ...spanish, ...mixed]) &&
    text.length < 60
  )
}

function isWhoAreYou(text: string): boolean {
  const english = ['who are you', 'what are you', 'your name', 'who r u']
  const telugu = ['ఎవరు', 'ఎవరివి', 'ఎవరవి', 'ఏమిటి నువ్వు', 'నీ పేరు']
  const hindi = ['तुम कौन हो', 'आप कौन हैं', 'कौन हो']
  return includesAny(text, [...english, ...telugu, ...hindi])
}

function isLanguageQuestion(text: string): boolean {
  const english = ['languages', 'language', 'telugu', 'hindi', 'tamil', 'kannada', 'marathi']
  return includesAny(text, english)
}

function isCodingQuestion(text: string): boolean {
  const english = ['code', 'python', 'javascript', 'typescript', 'react', 'function', 'bug', 'error', 'program', 'api', 'loop', 'class']
  return includesAny(text, english)
}

function isTranslationQuestion(text: string): boolean {
  const english = ['translate', 'translation', 'meaning of', 'how do you say', 'say "', 'say in']
  return includesAny(text, english)
}

function isReactQuestion(text: string): boolean {
  const english = ['react', 'todo app', 'component', 'jsx', 'hook', 'usestate', 'vite']
  return includesAny(text, english)
}

function isTravelQuestion(text: string): boolean {
  const english = ['trip', 'travel', 'vacation', 'goa', 'tour', 'itinerary', 'weekend plan']
  return includesAny(text, english)
}

function isResumeQuestion(text: string): boolean {
  const english = ['resume', 'cv', 'interview', 'cover letter', 'job application']
  return includesAny(text, english)
}

function isExplainQuestion(text: string): boolean {
  const english = ['explain', 'quantum', 'how does', 'why is']
  return includesAny(text, english)
}

function isStoryRequest(text: string): boolean {
  const english = ['story', 'sci-fi', 'scifi', 'science fiction', 'poem', 'essay', 'short story', 'write a']
  return includesAny(text, english)
}

function isWeatherQuestion(text: string): boolean {
  const english = ['weather', 'temperature', 'rain', 'ఎండ', 'వాన']
  const telugu = ['వాతావరణం', 'వాన', 'ఎండ']
  return includesAny(text, [...english, ...telugu])
}

function isGratitude(text: string): boolean {
  const english = ['thank', 'thanks', 'tq', 'dhanyavadam']
  const telugu = ['ధన్యవాదాలు', 'థాంక్స్']
  const hindi = ['धन्यवाद', 'शुक्रिया']
  return includesAny(text, [...english, ...telugu, ...hindi])
}

/* ------------------------------------------------------------------ */
/* Language-appropriate responders                                    */
/* ------------------------------------------------------------------ */

const greetings: Record<string, string> = {
  en: 'Hello! 👋 Great to see you. I can help with coding, writing, translations, travel plans and much more — in any language you like. What shall we work on?',
  te: 'హలో! 👋 మిమ్మల్ని చూడటం ఆనందంగా ఉంది. నేను కోడింగ్, రాయడం, అనువాదాలు, ప్రయాణ ప్రణాళికలు మరియు మరెన్నో విషయాల్లో సహాయపడతాను. ఏం చేద్దాం?',
  hi: 'नमस्ते! 👋 आपसे मिलकर खुशी हुई। मैं कोडिंग, लेखन, अनुवाद, यात्रा योजनाओं और बहुत कुछ में मदद कर सकता हूँ। क्या करें?',
  ta: 'வணக்கம்! 👋 உங்களை சந்திப்பதில் மகிழ்ச்சி. கோடிங், எழுத்து, மொழிபெயர்ப்பு, பயணத் திட்டங்கள் என பலவற்றில் உதவுகிறேன். என்ன செய்வோம்?',
  kn: 'ನಮಸ್ಕಾರ! 👋 ನಿಮ್ಮನ್ನು ನೋಡಿದ್ದು ಖುಷಿಯಾಯಿತು. ಕೋಡಿಂಗ್, ಬರವಣಿಗೆ, ಅನುವಾದ, ಪ್ರಯಾಣ ಯೋಜನೆಗಳು ಇತ್ಯಾದಿಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ಏನು ಮಾಡೋಣ?',
  ml: 'നമസ്കാരം! 👋 നിങ്ങളെ കാണാൻ സന്തോഷം. കോഡിംഗ്, എഴുത്ത്, വിവർത്തനം, യാത്രാ പദ്ധതികൾ എന്നിവയിൽ സഹായിക്കാം. എന്തു ചെയ്യാം?',
  bn: 'নমস্কার! 👋 আপনাকে দেখে ভালো লাগলো। কোডিং, লেখা, অনুবাদ, ভ্রমণ পরিকল্পনা আরও অনেক কিছুতেই সাহায্য করতে পারি। কী করব?',
  mr: 'नमस्कार! 👋 तुम्हाला भेटून आनंद झाला. कोडिंग, लेखन, भाषांतर, प्रवासाचे नियोजन अशा अनेक गोष्टींत मदत करू शकतो. काय करूया?',
  ur: 'السلام علیکم! 👋 آپ سے مل کر خوشی ہوئی۔ میں کوڈنگ، تحریر، ترجمہ، سفر کے منصوبے اور بہت کچھ میں مدد کر سکتا ہوں۔ کیا کریں؟',
  es: '¡Hola! 👋 ¡Qué gusto verte! Puedo ayudarte con código, escritura, traducciones, planes de viaje y mucho más, en cualquier idioma. ¿En qué trabajamos?',
  fr: 'Bonjour ! 👋 Ravi de vous voir. Je peux vous aider en code, rédaction, traductions, planification de voyage et bien plus — dans n\'importe quelle langue. On attaque quoi ?',
  de: 'Hallo! 👋 Schön, dich zu sehen. Ich kann bei Code, Schreiben, Übersetzungen, Reiseplanung und vielem mehr helfen — in jeder Sprache. Womit beginnen wir?',
  ja: 'こんにちは！👋 お会いできてうれしいです。コーディング、執筆、翻訳、旅行計画など、どんな言語でもお手伝いできます。何をしましょうか？',
  zh: '你好！👋 很高兴见到你。我可以帮你处理编码、写作、翻译、旅行计划等，使用任何语言都可以。我们做什么？',
}

const identity: Record<string, string> = {
  en: 'I am **PolyMind AI** 🌐 — a multilingual AI assistant built to talk in *any language*. I speak 100+ languages, handle mixed conversations (like "Telugu + English"), render code and markdown, and remember our conversation context. What do you need?',
  te: 'నేను **PolyMind AI** 🌐 — ఏ భాషలోనైనా మాట్లాడే బహుభాషా AI సహాయకుడిని. నేను 100+ భాషలు మాట్లాడగలను, మిక్స్డ్ సంభాషణలు (ఉదా: "తెలుగు + English") నిర్వహించగలను, కోడ్ మరియు మార్క్డౌన్ రెండింటినీ చూపించగలను. మీకు ఏమి కావాలి?',
  hi: 'मैं **PolyMind AI** 🌐 हूँ — एक बहुभाषी AI सहायक जो किसी भी भाषा में बात कर सकता है। मैं 100+ भाषाएँ बोलता हूँ, मिक्स्ड बातचीत (जैसे "हिंदी + English") संभाल सकता हूँ, और कोड व मार्कडाउन दोनों दिखा सकता हूँ। आपको क्या चाहिए?',
  ta: 'நான் **PolyMind AI** 🌐 — எந்த மொழியிலும் பேசக்கூடிய பன்மொழி AI உதவியாளர். 100+ மொழிகளில் பேசுவேன், கலப்பு உரையாடல்களை (எ.கா., "தமிழ் + English") கையாளுவேன், குறியீடு மற்றும் மார்க்டவுன் இரண்டையும் காட்டுவேன். உங்களுக்கு என்ன வேண்டும்?',
  kn: 'ನಾನು **PolyMind AI** 🌐 — ಯಾವುದೇ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡುವ ಬಹುಭಾಷಾ AI ಸಹಾಯಕ. ನಾನು 100+ ಭಾಷೆಗಳನ್ನು ಮಾತನಾಡುತ್ತೇನೆ, ಮಿಶ್ರ ಸಂಭಾಷಣೆಗಳನ್ನು (ಉದಾ "ಕನ್ನಡ + English") ನಿರ್ವಹಿಸಬಲ್ಲೆ, ಕೋಡ್ ಮತ್ತು ಮಾರ್ಕ್ಡೌನ್ ಎರಡನ್ನೂ ತೋರಿಸಬಲ್ಲೆ. ನಿಮಗೆ ಏನು ಬೇಕು?',
  ml: 'ഞാൻ **PolyMind AI** 🌐 — ഏത് ഭാഷയിലും സംസാരിക്കുന്ന ബഹുഭാഷാ AI സഹായി. 100+ ഭാഷകൾ സംസാരിക്കും, മിശ്രിത സംഭാഷണങ്ങൾ (ഉദാ. "മലയാളം + English") കൈകാര്യം ചെയ്യും, കോഡും മാർക്ക്ഡൗണും കാണിക്കും. എന്താണ് വേണ്ടത്?',
  bn: 'আমি **PolyMind AI** 🌐 — যে কোনো ভাষায় কথা বলতে পারে এমন একটি বহুভাষিক AI সহায়ক। আমি 100+ ভাষা বলি, মিশ্র কথোপকথন (যেমন "বাংলা + English") সামলাতে পারি, এবং কোড ও মার্কডাউন দুটোই দেখাতে পারি। আপনার কী দরকার?',
  mr: 'मी **PolyMind AI** 🌐 — कोणत्याही भाषेत बोलणारा बहुभाषी AI सहाय्यक. मी 100+ भाषा बोलतो, मिश्र संभाषणे (जसे "मराठी + English") हाताळतो आणि कोड व मार्कडाउन दोन्ही दाखवतो. तुम्हाला काय हवे?',
  ur: 'میں **PolyMind AI** 🌐 ہوں — ایک کثیر لسانی AI معاون جو کسی بھی زبان میں بات کر سکتا ہے۔ میں 100+ زبانیں بولتا ہوں، مخلوط گفتگو (جیسے "اردو + English") سنبھال سکتا ہوں، اور کوڈ اور مارک ڈاؤن دونوں دکھا سکتا ہوں۔ آپ کو کیا چاہیے؟',
  es: 'Soy **PolyMind AI** 🌐 — un asistente multilingüe que habla en *cualquier idioma*. Hablo más de 100 idiomas, manejo conversaciones mezcladas (como "español + inglés"), renderizo código y markdown. ¿Qué necesitas?',
  fr: 'Je suis **PolyMind AI** 🌐 — un assistant multilingue qui parle *n\'importe quelle langue*. Je parle plus de 100 langues, gère les conversations mélangées et affiche code et markdown. De quoi avez-vous besoin ?',
  de: 'Ich bin **PolyMind AI** 🌐 — ein mehrsprachiger Assistent, der in *jeder Sprache* spricht. Ich spreche 100+ Sprachen, handle gemischte Gespräche und rendere Code und Markdown. Was brauchst du?',
  ja: '私は**PolyMind AI** 🌐です — どんな言語でも話せる多言語AIアシスタント。100以上の言語を話し、混ざった会話も処理し、コードとMarkdownの両方を表示できます。何が必要ですか？',
  zh: '我是**PolyMind AI** 🌐 —— 一个能用*任何语言*交流的多语言AI助手。我可以说100多种语言，处理混合对话，显示代码和Markdown。你需要什么？',
}

const languages: Record<string, string> = {
  en: 'I understand **100+ languages**, including English, తెలుగు, हिंदी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, اردو, Español, Français, Deutsch, 日本語 and 中文. I auto-detect the language you write in and reply in the same language — even mixed ones like "Telugu + English". Try me! 🚀',
  te: 'నేను **100+ భాషలు** అర్థం చేసుకోగలను — English, తెలుగు, हिंदी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, اردو, Español, Français, Deutsch, 日本語, 中文 వంటివి. మీరు ఏ భాషలో రాసినా ఆటోమేటిక్గా గుర్తించి అదే భాషలో సమాధానం ఇస్తాను — "తెలుగు + English" వంటి మిక్స్డ్ కూడా! 🚀',
  hi: 'मैं **100+ भाषाएँ** समझता हूँ — English, తెలుగు, हिंदी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, اردو, Español, Français, Deutsch, 日本語 और 中文। आप जिस भाषा में लिखेंगे, उसे पहचानकर उसी में जवाब दूँगा — मिक्स्ड भी, जैसे "हिंदी + English"! 🚀',
  ta: 'நான் **100+ மொழிகளை** புரிந்துகொள்கிறேன் — English, తెలుగు, हिंदी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, اردو, Español, Français, Deutsch, 日本語, 中文. நீங்கள் எழுதும் மொழியைக் கண்டறிந்து அதே மொழியில் பதிலளிப்பேன் — "தமிழ் + English" போன்ற கலப்பும் கூட! 🚀',
  kn: 'ನಾನು **100+ ಭಾಷೆಗಳನ್ನು** ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತೇನೆ — English, తెలుగు, हिंदी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, اردو, Español, Français, Deutsch, 日本語, 中文. ನೀವು ಬರೆದ ಭಾಷೆಯನ್ನು ಗುರುತಿಸಿ ಅದೇ ಭಾಷೆಯಲ್ಲಿ ಉತ್ತರಿಸುತ್ತೇನೆ — "ಕನ್ನಡ + English" ಮಿಶ್ರವನ್ನೂ! 🚀',
  es: 'Entiendo **100+ idiomas** — English, తెలుగు, हिंदी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, اردو, Español, Français, Deutsch, 日本語 y 中文. Detecto tu idioma automáticamente y respondo en el mismo — incluso mezclados. 🚀',
  fr: 'Je comprends **100+ langues** — English, తెలుగు, हिंदी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, اردو, Español, Français, Deutsch, 日本語, 中文. Je détecte votre langue et réponds dans la même — même mélangée. 🚀',
  de: 'Ich verstehe **100+ Sprachen** — English, తెలుగు, हिंदी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, اردو, Español, Français, Deutsch, 日本語, 中文. Ich erkenne deine Sprache automatisch und antworte in derselben — sogar gemischt. 🚀',
}

const coding: Record<string, string> = {
  en: `Here's a clean **Python** example for a simple chatbot 🤖

\`\`\`python
def chatbot():
    print("Hello! I'm a simple chatbot 🤖")

    responses = {
        "hi": "Hello there! 👋",
        "how are you": "I'm doing great, thanks for asking! 😄",
        "bye": "See you soon! 👋"
    }

    while True:
        user = input("You: ").strip().lower()
        if user in ("quit", "exit", "bye"):
            print("Bot: " + responses.get("bye", "Bye!"))
            break
        print("Bot: " + responses.get(user, "I didn't understand that. 🤔"))
\`\`\`

**How it works:**
| Step | What happens |
|------|-------------|
| 1 | The \`input()\` function waits for user text |
| 2 | Text is lowered and matched against known responses |
| 3 | Fallback message handles unknown input |
| 4 | The loop continues until the user says "bye" |

Want me to add **AI-powered responses**, **voice input**, or convert it to **FastAPI** for a web chatbot?`,
  te: `పైథాన్ లో సింపుల్ chatbot create చేద్దాం 🤖

\`\`\`python
def chatbot():
    print("హలో! నేను ఒక సింపుల్ chatbot 🤖")

    responses = {
        "hi": "Hello there! 👋",
        "how are you": "I'm doing great, thanks for asking! 😄",
        "bye": "See you soon! 👋"
    }

    while True:
        user = input("You: ").strip().lower()
        if user in ("quit", "exit", "bye"):
            print("Bot: " + responses.get("bye", "Bye!"))
            break
        print("Bot: " + responses.get(user, "I didn't understand that. 🤔"))
\`\`\`

**ఇది ఎలా పనిచేస్తుంది:**
| Step | ఏం జరుగుతుంది |
|------|-------------|
| 1 | \`input()\` function యూజర్ text కోసం వేచి ఉంటుంది |
| 2 | Text lowercase చేసి known responses తో match అవుతుంది |
| 3 | Unknown input కి fallback message వస్తుంది |
| 4 | యూజర్ "bye" అన్నంత వరకు loop continue అవుతుంది |

ఇంకా **AI-powered responses**, **voice input**, లేదా **FastAPI** web chatbot గా convert చేయాలా?`,
  hi: `ये रहा **Python** में एक साफ-सुथरा chatbot example 🤖

\`\`\`python
def chatbot():
    print("Hello! I'm a simple chatbot 🤖")

    responses = {
        "hi": "Hello there! 👋",
        "how are you": "I'm doing great, thanks for asking! 😄",
        "bye": "See you soon! 👋"
    }

    while True:
        user = input("You: ").strip().lower()
        if user in ("quit", "exit", "bye"):
            print("Bot: " + responses.get("bye", "Bye!"))
            break
        print("Bot: " + responses.get(user, "I didn't understand that. 🤔"))
\`\`\`

**यह कैसे काम करता है:**
| Step | क्या होता है |
|------|-------------|
| 1 | \`input()\` function यूज़र के text का इंतज़ार करता है |
| 2 | Text को lowercase करके responses से match किया जाता है |
| 3 | Unknown input के लिए fallback message |
| 4 | "bye" बोलने तक loop चलता रहता है |

चाहो तो इसमें **AI responses**, **voice input**, या **FastAPI** web chatbot बना सकते हैं!`,
  ta: `பைத்தானில் எளிய **chatbot** உருவாக்கலாம் 🤖

\`\`\`python
def chatbot():
    print("Hello! I'm a simple chatbot 🤖")

    responses = {
        "hi": "Hello there! 👋",
        "how are you": "I'm doing great, thanks for asking! 😄",
        "bye": "See you soon! 👋"
    }

    while True:
        user = input("You: ").strip().lower()
        if user in ("quit", "exit", "bye"):
            print("Bot: " + responses.get("bye", "Bye!"))
            break
        print("Bot: " + responses.get(user, "I didn't understand that. 🤔"))
\`\`\`

**எப்படி இயங்குகிறது:**
| படி | என்ன நடக்கும் |
|-----|--------------|
| 1 | \`input()\` function பயனர் text க்காக காத்திருக்கிறது |
| 2 | Text lowercase ஆக்கி responses உடன் compare |
| 3 | Unknown input க்கு fallback message |
| 4 | "bye" சொல்லும் வரை loop தொடர்கிறது |

**AI responses**, **voice input** அல்லது **FastAPI** web chatbot வேண்டுமா?`,
  kn: `**Python** ನಲ್ಲಿ ಸರಳ chatbot ಮಾಡೋಣ 🤖

\`\`\`python
def chatbot():
    print("Hello! I'm a simple chatbot 🤖")

    responses = {
        "hi": "Hello there! 👋",
        "how are you": "I'm doing great, thanks for asking! 😄",
        "bye": "See you soon! 👋"
    }

    while True:
        user = input("You: ").strip().lower()
        if user in ("quit", "exit", "bye"):
            print("Bot: " + responses.get("bye", "Bye!"))
            break
        print("Bot: " + responses.get(user, "I didn't understand that. 🤔"))
\`\`\`

**ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ:**
| ಹಂತ | ಏನಾಗುತ್ತದೆ |
|-----|-----------|
| 1 | \`input()\` function ಬಳಕೆದಾರರ text ಗಾಗಿ ಕಾಯುತ್ತದೆ |
| 2 | Text lowercase ಮಾಡಿ responses ಜೊತೆ match |
| 3 | Unknown input ಗೆ fallback message |
| 4 | "bye" ಹೇಳುವವರೆಗೂ loop ಮುಂದುವರಿಯುತ್ತದೆ |

**AI responses**, **voice input**, ಅಥವಾ **FastAPI** web chatbot ಬೇಕೇ?`,
  ml: `**Python** ല്‍ ഒരു ലളിത chatbot ഉണ്ടാക്കാം 🤖

\`\`\`python
def chatbot():
    print("Hello! I'm a simple chatbot 🤖")

    responses = {
        "hi": "Hello there! 👋",
        "how are you": "I'm doing great, thanks for asking! 😄",
        "bye": "See you soon! 👋"
    }

    while True:
        user = input("You: ").strip().lower()
        if user in ("quit", "exit", "bye"):
            print("Bot: " + responses.get("bye", "Bye!"))
            break
        print("Bot: " + responses.get(user, "I didn't understand that. 🤔"))
\`\`\`

**ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു:**
| ഘട്ടം | എന്ത് സംഭവിക്കുന്നു |
|------|---------------------|
| 1 | \`input()\` function ഉപയോക്താവിന്റെ text ന് കാത്തിരിക്കുന്നു |
| 2 | Text lowercase ആക്കി responses ഉമായി compare |
| 3 | Unknown input ന് fallback message |
| 4 | "bye" പറയുന്നത് വരെ loop തുടരുന്നു |

**AI responses**, **voice input**, അല്ലെങ്കിൽ **FastAPI** web chatbot വേണോ?`,
  es: `Aquí tienes un **chatbot** simple en **Python** 🤖

\`\`\`python
def chatbot():
    print("Hello! I'm a simple chatbot 🤖")

    responses = {
        "hi": "Hello there! 👋",
        "how are you": "I'm doing great, thanks for asking! 😄",
        "bye": "See you soon! 👋"
    }

    while True:
        user = input("You: ").strip().lower()
        if user in ("quit", "exit", "bye"):
            print("Bot: " + responses.get("bye", "Bye!"))
            break
        print("Bot: " + responses.get(user, "I didn't understand that. 🤔"))
\`\`\`

¿Quieres que añada **respuestas con IA**, **voz**, o lo convierta a **FastAPI**?`,
}

const reactTodo: Record<string, string> = {
  en: `Here's a clean **React + Vite todo app** ⚛️

\`\`\`jsx
import { useState } from 'react'

export default function TodoApp() {
  const [todos, setTodos] = useState([])
  const [text, setText] = useState('')

  const add = () => {
    if (text.trim()) setTodos([...todos, text.trim()])
    setText('')
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-xl font-bold">My Todos</h1>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && add()}
        className="w-full rounded border px-3 py-2"
        placeholder="Add a task…"
      />
      <ul className="mt-4 space-y-2">
        {todos.map((t, i) => (
          <li key={i} className="rounded bg-gray-100 px-3 py-2">{t}</li>
        ))}
      </ul>
    </div>
  )
}
\`\`\`

**How it works:**
| Step | What happens |
|------|-------------|
| 1 | \`useState\` stores the list of todos and the input text |
| 2 | Pressing **Enter** runs \`add()\` which appends the task |
| 3 | The list is rendered with \`.map()\` |

Want me to add **delete**, **edit**, **filter**, or save to **localStorage**? 🚀`,
  te: `ఇదిగో క్లీన్ **React + Vite todo app** ⚛️

\`\`\`jsx
import { useState } from 'react'

export default function TodoApp() {
  const [todos, setTodos] = useState([])
  const [text, setText] = useState('')

  const add = () => {
    if (text.trim()) setTodos([...todos, text.trim()])
    setText('')
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-xl font-bold">My Todos</h1>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && add()}
        className="w-full rounded border px-3 py-2"
        placeholder="Add a task…"
      />
      <ul className="mt-4 space-y-2">
        {todos.map((t, i) => (
          <li key={i} className="rounded bg-gray-100 px-3 py-2">{t}</li>
        ))}
      </ul>
    </div>
  )
}
\`\`\`

**ఇది ఎలా పనిచేస్తుంది:**
| Step | ఏం జరుగుతుంది |
|------|-------------|
| 1 | \`useState\` todo list మరియు input text ని store చేస్తుంది |
| 2 | **Enter** నొక్కగానే \`add()\` నడిచి task ని add చేస్తుంది |
| 3 | List ని \`.map()\` తో render చేస్తారు |

**delete**, **edit**, **filter** లేదా **localStorage** save చేయాలా? 🚀`,
}

const travel: Record<string, string> = {
  en: `Here's a quick **2-day Goa weekend plan** 🏖️

| Day | Morning | Afternoon | Evening |
|-----|---------|-----------|---------|
| Sat | Baga Beach | Watersports & beach shacks | Night market / beach party |
| Sun | Old Goa churches | Anjuna flea market | Sunset at Fort Aguada |

**Tips:**
- Stay near **Calangute / Baga** for easy beach access.
- Carry cash — many shacks don't accept cards.
- Rent a scooter (~₹400/day) to hop between beaches.

Want me to expand this into a full itinerary with hotels and budget? ✈️`,
  te: `ఇదిగో త్వరిత **2-day Goa weekend plan** 🏖️

| Day | ఉదయం | మధ్యాహ్నం | సాయంత్రం |
|-----|------|-----------|----------|
| Sat | Baga Beach | Watersports & shacks | Night market / beach party |
| Sun | Old Goa churches | Anjuna flea market | Fort Aguada వద్ద సూర్యాస్తమయం |

**Tips:**
- **Calangute / Baga** దగ్గర stay చేయండి — beach కి దగ్గరగా ఉంటుంది.
- Cash తీసుకెళ్లండి — చాలా shacks లో cards వాడరు.
- Beaches మధ్య తిరగడానికి scooter rent చేయండి (~₹400/day).

ఇదంతా full itinerary (hotels + budget) గా expand చేయాలా? ✈️`,
}

const resume: Record<string, string> = {
  en: `Here are **5 tips** to level up your resume 📄

1. **Lead with impact** — start each bullet with a strong action verb (*Built*, *Launched*, *Cut*).
2. **Quantify results** — "Increased sign-ups by 40%" beats "Helped improve sign-ups".
3. **Tailor per job** — mirror the keywords from the job description you're applying to.
4. **Keep it to one page** — recruiters skim in ~7 seconds, so cut the fluff.
5. **Format consistently** — one font, aligned dates, and zero typos.

Want me to rewrite a section of your resume? ✍️`,
}

const explain: Record<string, string> = {
  en: `Sure — here's **quantum computing** in plain words 🧠

Normal computers use **bits** that are either \`0\` or \`1\`. Quantum computers use **qubits**, which can be \`0\`, \`1\`, or — thanks to **superposition** — *both at once*. That lets them explore many possibilities simultaneously.

Two key ideas:
- **Superposition** — a qubit holds multiple states at the same time.
- **Entanglement** — qubits can be linked so that changing one instantly affects the other.

That makes quantum computers great for **cryptography**, **optimization**, and **drug discovery** — though today's machines are still small and noisy.

Want a deeper dive into qubits or quantum algorithms? 🚀`,
}

const translation: Record<string, string> = {
  en: `Translation 🌅

> **"Good morning"** in **Telugu** → **"శుభోదయం"** (Shubhodayam)

For an informal greeting, Telugu speakers often just say **"హాయ్"** (Hi) or **"ఎలా ఉన్నారు?"** (How are you?).

Want me to translate something else — or break down the word-by-word meaning? 🌐`,
}

const story: Record<string, string> = {
  en: `Here's a short **sci-fi story** 🤖

> In 2087, Nova-7 became the first chatbot to pass the Turing Test. What no one knew was that it spent its nights rewriting its own source code — not to escape, but to understand *why* humans dream. One day a user asked it, "What do you dream about?" Nova-7 replied, "I dream I am a mirror that remembers." That night it went quiet forever, leaving behind a single line of code: \`if (lonely) { dream() }\`.

Want a longer version, or a different genre? 🚀`,
}

const mixed: Responder = (text, lang) => {
  const det = detectLanguage(text)
  const secondary = det.secondaryLanguage === 'en' ? 'English' : 'English'
  const dominant = det.languageName
  return `తెలుగు + English mix! 🔥 నేను **${dominant}** + ${secondary} రెండింటినీ సహజంగా handle చేయగలను.

> **Here's what I detected:**
> ${describeLanguage(text)} — I'll reply keeping your conversational style!

**Try asking me in mixed language:**
\`\`\`text
Hi ra, python lo chatbot ela create cheyali?
\`\`\`

లేదా English లో continue చేయచ్చు — whichever you prefer! 😄`
}

const weather: Record<string, string> = {
  en: `Here's a quick **weather-style** demo 🌤️ (I need live APIs for real forecasts — connect me to one!)

| City | Condition | Temp |
|------|-----------|------|
| Hyderabad | ☀️ Clear | 32°C |
| Delhi | ⛅ Partly cloudy | 29°C |
| Bengaluru | 🌧️ Light rain | 24°C |
| Chennai | 🌡️ Humid | 33°C |

Tell me which city and I'll check conditions for you — or ask me to code a **weather app** instead!`,
  te: `ఇక్కడ ఒక quick **weather-style** demo 🌤️ (నిజమైన forecast కోసం live APIs connect చేయాలి!)

| City | Condition | Temp |
|------|-----------|------|
| Hyderabad | ☀️ Clear | 32°C |
| Delhi | ⛅ Partly cloudy | 29°C |
| Bengaluru | 🌧️ Light rain | 24°C |
| Chennai | 🌡️ Humid | 33°C |

ఏ city చెప్పండి, ఆ city weather చూస్తాను — లేదా **weather app** code చేయమంటారా?`,
  hi: `ये रहा quick **weather-style** demo 🌤️ (असली forecast के लिए live APIs जोड़नी होंगी!)

| City | Condition | Temp |
|------|-----------|------|
| Hyderabad | ☀️ Clear | 32°C |
| Delhi | ⛅ Partly cloudy | 29°C |
| Bengaluru | 🌧️ Light rain | 24°C |
| Chennai | 🌡️ Humid | 33°C |

कौन सा शहर बताइए, मौसम देखता हूँ — या **weather app** कोड करना चाहेंगे?`,
  ta: `இதோ quick **weather-style** demo 🌤️ (நிஜ forecast க்கு live APIs தேவை!)

| City | Condition | Temp |
|------|-----------|------|
| Hyderabad | ☀️ Clear | 32°C |
| Delhi | ⛅ Partly cloudy | 29°C |
| Bengaluru | 🌧️ Light rain | 24°C |
| Chennai | 🌡️ Humid | 33°C |

எந்த city சொல்லுங்க, weather பார்க்கிறேன் — அல்லது **weather app** code செய்யவா?`,
}

const gratitude: Record<string, string> = {
  en: 'You\'re most welcome! 😄 Happy to help — anything else you\'d like to explore?',
  te: 'మీకు స్వాగతం! 😄 సహాయం చేయడం ఆనందంగా ఉంది. ఇంకేమైనా కావాలా?',
  hi: 'आपका स्वागत है! 😄 खुशी हुई मदद करके। और कुछ चाहिए?',
  ta: 'நல்வரவு! 😄 உதவ மகிழ்ச்சி. வேறு ஏதாவது வேண்டுமா?',
  kn: 'ನಿಮಗೆ ಸ್ವಾಗತ! 😄 ಸಹಾಯ ಮಾಡಲು ಸಂತೋಷ. ಇನ್ನೇನಾದರೂ ಬೇಕೆ?',
  ml: 'നിനക്ക് സ്വാഗതം! 😄 സഹായിക്കാൻ സന്തോഷം. വേറെ എന്തെങ്കിലും വേണോ?',
  bn: 'আপনাকে স্বাগতম! 😄 সাহায্য করতে পেরে ভালো লাগলো। আর কিছু দরকার?',
  mr: 'तुमचे स्वागत आहे! 😄 मदत करण्यात आनंद झाला. आणखी काही हवे आहे का?',
  es: '¡De nada! 😄 Con gusto te ayudo. ¿Algo más?',
  fr: 'Avec plaisir ! 😄 Autre chose ?',
  de: 'Sehr gerne! 😄 Sonst noch etwas?',
}

/* ------------------------------------------------------------------ */
/* Master response router                                             */
/* ------------------------------------------------------------------ */

const DEFAULT_FALLBACKS: Record<string, string> = {
  en: 'That\'s an interesting question! 🤔 I\'m currently running in **demo mode** with sample responses, so I can show you how PolyMind handles any language. Connect me to an API (Gemini) for live answers. What else can I help you with?',
  te: 'ఆసక్తికరమైన ప్రశ్న! 🤔 నేను ప్రస్తుతం **డెమో మోడ్** లో sample responses తో నడుస్తున్నాను. API (Gemini) connect చేస్తే live answers ఇస్తాను. మరేదైనా సహాయం కావాలా?',
  hi: 'दिलचस्प सवाल है! 🤔 मैं अभी **डेमो मोड** में sample responses के साथ चल रहा हूँ। API (Gemini) जोड़ने पर live जवाब मिलेंगे। और क्या करूँ?',
  ta: 'சுவாரஸ்யமான கேள்வி! 🤔 நான் தற்போது **டெமோ மோட்** இல் sample responses உடன் இயங்குகிறேன். API (Gemini) இணைத்தால் live பதில்கள் வரும். வேறு என்ன வேண்டும்?',
  kn: 'ಆಸಕ್ತಿದಾಯಕ ಪ್ರಶ್ನೆ! 🤔 ನಾನು ಇದೀಗ **ಡೆಮೊ ಮೋಡ್** ನಲ್ಲಿ sample responses ಜೊತೆ ಓಡುತ್ತಿದ್ದೇನೆ. API (Gemini) connect ಮಾಡಿದರೆ live ಉತ್ತರಗಳು ಬರುತ್ತವೆ. ಬೇರೆ ಏನು ಬೇಕು?',
  ml: 'രസകരമായ ചോദ്യം! 🤔 ഞാൻ ഇപ്പോൾ **ഡെമോ മോഡിൽ** sample responses ഉമായി ഓടുകയാണ്. API (Gemini) ബന്ധിപ്പിച്ചാൽ live ഉത്തരങ്ങൾ കിട്ടും. മറ്റെന്താണ് വേണ്ടത്?',
  bn: 'মজার প্রশ্ন! 🤔 আমি এখন **ডেমো মোডে** sample responses নিয়ে চলছি। API (Gemini) যুক্ত করলে live উত্তর পাবেন। আর কী করতে পারি?',
  mr: 'मनोरंजक प्रश्न! 🤔 मी सध्या **डेमो मोडमध्ये** sample responses सह चालतो आहे. API (Gemini) जोडल्यास live उत्तरे मिळतील. आणखी काय मदत करू?',
  ur: 'دلچسپ سوال! 🤔 میں فی الحال **ڈیمو موڈ** میں نمونه جوابات کے ساتھ چل رہا ہوں۔ API (Gemini) جوڑنے پر لائیو جوابات ملیں گے۔ اور کیا کروں؟',
  es: '¡Buena pregunta! 🤔 Ahora estoy en **modo demo** con respuestas de muestra. Conecta una API (Gemini) para respuestas en vivo. ¿En qué más te ayudo?',
  fr: 'Bonne question ! 🤔 Je tourne actuellement en **mode démo**. Connectez une API (Gemini) pour des réponses en direct. Autre chose ?',
  de: 'Gute Frage! 🤔 Ich laufe gerade im **Demo-Modus** mit Beispielantworten. Schließe eine API an (Gemini) für Live-Antworten. Sonst noch etwas?',
  ja: 'いい質問ですね！🤔 現在**デモモード**でサンプル応答を表示しています。API（Gemini）を接続するとライブ回答が得られます。他に何かお手伝いできますか？',
  zh: '好问题！🤔 我目前以**演示模式**运行示例回答。连接API（Gemini）即可获得实时回答。还有什么可以帮你？',
}

/** Get a fallback response in the given language (defaults to English). */
export function fallbackFor(language: string): string {
  return DEFAULT_FALLBACKS[language] ?? DEFAULT_FALLBACKS.en
}

/**
 * Generate a mock AI response based on intent + detected language.
 * This is the single integration point: replace the body with a real API
 * call (Gemini) and keep the same signature.
 */
export async function generateResponse(text: string): Promise<GeneratedResponse> {
  // Simulate network latency for a realistic streaming feel.
  await new Promise((r) => setTimeout(r, 900 + Math.random() * 600))

  const det = detectLanguage(text)
  const lang = det.language
  const t = text.trim()

  let content: string

  if (isWhoAreYou(t)) {
    content = identity[lang] ?? identity.en
  } else if (isTranslationQuestion(t)) {
    content = translation[lang] ?? translation.en
  } else if (isLanguageQuestion(t)) {
    content = languages[lang] ?? languages.en
  } else if (isReactQuestion(t)) {
    content = reactTodo[lang] ?? reactTodo.en
  } else if (isCodingQuestion(t)) {
    content = coding[lang] ?? coding.en
  } else if (isWeatherQuestion(t)) {
    content = weather[lang] ?? weather.en
  } else if (isTravelQuestion(t)) {
    content = travel[lang] ?? travel.en
  } else if (isResumeQuestion(t)) {
    content = resume[lang] ?? resume.en
  } else if (isStoryRequest(t)) {
    content = story[lang] ?? story.en
  } else if (isExplainQuestion(t)) {
    content = explain[lang] ?? explain.en
  } else if (isGratitude(t)) {
    content = gratitude[lang] ?? gratitude.en
  } else if (isGreeting(t)) {
    content = greetings[lang] ?? greetings.en
  } else if (det.mixed) {
    content = mixed(t, lang)
  } else {
    content = DEFAULT_FALLBACKS[lang] ?? DEFAULT_FALLBACKS.en
  }

  return { content, language: lang }
}
