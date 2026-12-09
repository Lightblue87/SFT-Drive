/**
 * Gibt eine von Admins hinterlegte externe URL nur dann zurück, wenn sie ein
 * erlaubtes Schema besitzt — sonst `undefined` (Link wird nicht gerendert).
 *
 * React 18 führt `javascript:`-URLs in `href` beim Antippen aus. Links wie
 * YouTube, Kurviger, Zello, WhatsApp, Tagesrouten oder Hotels stammen aus
 * freier Admin-Eingabe; ein gekaperter Admin-Account dürfte darüber kein
 * Skript bei Teilnehmern oder Besuchern ausführen können.
 *
 * Erlaubt: http, https und zello (Zello-App-Deep-Links).
 */
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'zello:'])

export function safeExternalUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  let trimmed = url.trim()
  if (!trimmed) return undefined
  // "kurviger.de/…" ohne Schema wäre sonst ein relativer Link innerhalb der App.
  if (!/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) trimmed = `https://${trimmed}`
  try {
    const parsed = new URL(trimmed)
    return ALLOWED_PROTOCOLS.has(parsed.protocol) ? trimmed : undefined
  } catch {
    return undefined
  }
}
