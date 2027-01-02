import { expect, it } from 'vitest'
import { run, type Result } from './runner'
import problems from '../../content/generated/playground.json'
import catalog from '../../content/generated/problems.json'
import { locales } from '../../domain/site'
import { temporaryCases } from '../../content/playground/samples'

it('publishes only the approved fields, without example cases', () => {
  expect(
    problems.map(({ id, slug, title, difficulty, solutions }) => ({
      id,
      slug,
      title,
      difficulty,
      methods: solutions.map(({ name }) => name),
    })),
  ).toEqual(catalog)
  for (const p of problems) {
    for (const locale of locales) {
      const first = temporaryCases(p.id, locale)[0] ?? p.cases[0]
      expect(first?.name?.trim(), p.id).toBeTruthy()
    }
    expect(Object.keys(p).sort()).toEqual([
      'cases',
      'difficulty',
      'id',
      'slug',
      'solutions',
      'title',
    ])
    for (const c of p.cases) {
      expect(c.name).not.toMatch(/example/i)
      expect(Object.keys(c).sort()).toEqual(['expected', 'input', 'name'])
    }
  }
})
it('runs every original solution against the first selectable case', async () => {
  for (const p of problems) {
    const first = temporaryCases(p.id, 'zh-TW')[0] ?? p.cases[0]
    for (const solution of p.solutions) {
      const results: Result[] = []
      await run(
        {
          id: p.id,
          source: solution.code,
          cases: [first],
        },
        (r) => results.push(r),
      )
      expect(results, p.id + ' ' + solution.name).toMatchObject([
        { passed: true },
      ])
    }
  }
}, 15000)
it('keeps host APIs out of the guest, limits output, and resets state', async () => {
  const results: Result[] = []
  const item = {
    name: 'test',
    input: 1,
    expected: ['undefined', 'undefined', 'undefined', 1],
  }
  await run(
    {
      id: '0169',
      source:
        'export default function(){for(let i=0;i<100;i++) console.log(i);globalThis.count=(globalThis.count||0)+1;return [typeof fetch,typeof postMessage,typeof document,globalThis.count]}',
      cases: [item, item],
    },
    (r) => results.push(r),
  )
  expect(results.map((r) => r.passed)).toEqual([true, true])
  expect(results[0].logs).toHaveLength(30)
})

it('interrupts a loop and reports guest errors separately from mismatches', async () => {
  const results: Result[] = []
  await run(
    {
      id: '0169',
      source:
        "export default function(n:number){if(n===1)while(true){};if(n===2)throw new Error('bad input');return n}",
      cases: [1, 2, 3].map((input) => ({ name: 'test', input, expected: 4 })),
    },
    (r) => results.push(r),
  )
  expect(results[0].timedOut).toBe(true)
  expect(results[1].error).toBe('bad input')
  expect(results[2]).toMatchObject({ passed: false, actual: '3' })
})
