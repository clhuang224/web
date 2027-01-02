import type { Locale } from '../domain/site'

export const difficultyLevels = [
  { value: 'easy', tag: 'Easy' },
  { value: 'medium', tag: 'Medium' },
  { value: 'hard', tag: 'Hard' },
] as const

export type DifficultyTag = (typeof difficultyLevels)[number]['tag']

export function difficultyTag(value: string) {
  return difficultyLevels.find((level) => level.value === value)?.tag ?? value
}

export function editorPath(locale: Locale, id: string | null) {
  return `/playground-assets/index.html?lang=${locale}&id=${id ?? ''}`
}
