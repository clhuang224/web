import type { Locale } from '../../domain/site'
import { sampleNames } from './labels'

// Retire these per problem as described in docs/plan.md#playground-test-cases.
const samples: Partial<Record<string, [unknown, unknown]>> = {
  '0001': [{ nums: [8, -2, 6, 13], target: 11 }, [1, 3]],
  '0002': [{ list1: [8, 9], list2: [6, 2] }, [4, 2, 1]],
  '0003': ['lynnsketch', 7],
  '0004': [{ nums1: [-8, 4, 12], nums2: [0, 10, 16] }, 7],
  '0005': ['xxlevelab', 'level'],
  '0020': ['{[()][]}', true],
  '0121': [[9, 4, 7, 2, 8, 5], 6],
  '0136': [[15, 9, 2, 15, 9], 2],
  '0169': [[6, 3, 6, 6, 1], 6],
  '0217': [[14, 7, 2, 7], true],
  '0242': [{ s: 'doodle', t: 'oddleo' }, true],
  '0268': [[4, 1, 0, 2], 3],
  '0283': [
    [4, 0, 7, 0, 0, 9],
    [4, 7, 9, 0, 0, 0],
  ],
  '0392': [{ s: 'ink', t: 'pinkpen' }, true],
  '0792': [{ s: 'playground', words: ['pay', 'lag', 'rug', 'pond'] }, 3],
}

export function temporaryCases(id: string, locale: Locale) {
  const sample = samples[id]
  const names = sampleNames[id]
  if (!sample && !names) return []
  if (!sample || !names) throw new Error('Incomplete temporary case for ' + id)
  const [input, expected] = sample
  return [{ name: names[locale], input, expected }]
}
