import { expect, it } from 'vitest'
import { locales } from '../domain/site'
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
