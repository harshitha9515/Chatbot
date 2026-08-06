import type { Conversation } from '../types'

/** Render a conversation as clean Markdown for export/sharing. */
export function conversationToMarkdown(conv: Conversation): string {
  const lines: string[] = [
    `# ${conv.title}`,
    '',
    `> Exported from PolyMind AI · ${new Date().toLocaleString()}`,
    '',
  ]

  for (const m of conv.messages) {
    const who = m.role === 'user' ? '**You**' : '**PolyMind AI**'
    lines.push(`## ${who}`, '', m.content || '_…_', '')
  }

  return lines.join('\n')
}

/** Render a conversation as plain text for quick copying/sharing. */
export function conversationToText(conv: Conversation): string {
  const lines: string[] = [`${conv.title} — exported from PolyMind AI\n`]
  for (const m of conv.messages) {
    const who = m.role === 'user' ? 'You' : 'PolyMind AI'
    lines.push(`${who}:`, m.content || '_…_', '')
  }
  return lines.join('\n')
}

/** Turn a conversation title into a safe filename slug. */
export function slugifyTitle(title: string): string {
  return (
    title
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'polymind-chat'
  )
}

/** Trigger a browser download of a Blob-backed file. */
function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** Trigger a browser download of a Markdown file. */
export function downloadMarkdown(content: string, filename: string) {
  downloadBlob(new Blob([content], { type: 'text/markdown;charset=utf-8' }), filename)
}

/** Trigger a browser download of a JSON blob. */
export function downloadJSON(data: unknown, filename: string) {
  downloadBlob(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' }),
    filename
  )
}
