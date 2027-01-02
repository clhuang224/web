import { expect, it } from 'vitest'
import { locales } from '../domain/site'
import { difficultyLabels } from './copy'
import { difficultyLevels, difficultyTag } from './playground'
import { labels } from './playground/labels'
import { tagColors } from './tags'
import problems from './generated/problems.json'
import { playgroundIntro } from './generated/playground-intro'

it.each(locales)('links to the original solutions in %s', (locale) => {
  const spans = playgroundIntro[locale].blocks.flatMap((block) =>
    block.kind === 'paragraph' ? block.spans : [],
  )
  expect(spans.map((span) => span.text).join('')).toContain('Vitest')
  expect(spans.filter((span) => span.href).map((span) => span.href)).toEqual([
    'https://github.com/clhuang224/leetcode-note',
  ])
})

it.each([
  ['zh-TW', '主控台', ['簡單', '中等', '困難']],
  ['en', 'Console', ['Easy', 'Medium', 'Hard']],
  ['ja', 'コンソール', ['初級', '中級', '上級']],
] as const)(
  'localizes the console and difficulty controls in %s',
  (locale, heading, levels) => {
    expect(labels[locale].console).toBe(heading)
    expect(
      difficultyLevels.map(({ tag }) => difficultyLabels[locale][tag]),
    ).toEqual(levels)
  },
)

it('uses the same difficulty keys for filtering and card colors', () => {
  for (const { difficulty } of problems) {
    const level = difficultyLevels.find(({ value }) => value === difficulty)
    expect(level, difficulty).toBeDefined()
    const tag = difficultyTag(difficulty)
    expect(tag).toBe(level?.tag)
    expect(tagColors[tag]).toBeDefined()
  }
})
