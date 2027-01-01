export const tagColors: Readonly<Record<string, string>> = {
  Easy: '#a6ebde',
  Medium: '#ffdc91',
  Hard: '#ffb6bc',
  React: '#aeeaff',
  TypeScript: '#b8d7fa',
  Vue: '#aff0ce',
  JavaScript: '#ffed84',
  HTML: '#ffbfa8',
  'Redux Toolkit': '#d7bff6',
  Vite: '#c6c5ff',
  Notion: '#e1e4e6',
}

export const fallbackTagColor = '#e6d5ff'

export function tagColor(tag: string) {
  return tagColors[tag] ?? fallbackTagColor
}
