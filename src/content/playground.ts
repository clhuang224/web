import type { Locale } from '../domain/site'

export function editorPath(locale: Locale, id: string | null) {
  return `/playground-assets/index.html?lang=${locale}&id=${id ?? ''}`
}
