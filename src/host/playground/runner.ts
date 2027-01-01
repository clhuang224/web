import variant from '@jitl/quickjs-singlefile-browser-release-sync'
import {
  newQuickJSWASMModuleFromVariant,
  shouldInterruptAfterDeadline,
} from 'quickjs-emscripten-core'
import ts from 'typescript'

export interface Fixture {
  name: string
  input: unknown
  expected: unknown
}
export interface Job {
  id: string
  source: string
  cases: Fixture[]
}
export interface Result {
  actual?: string
  error?: string
  timedOut?: boolean
  passed: boolean
  ms: number
  logs: string[]
}

const engine = newQuickJSWASMModuleFromVariant(variant)

function compile(source: string) {
  if (source.length > 100000)
    throw new Error('Source exceeds 100,000 characters.')
  const { outputText, diagnostics } = ts.transpileModule(source, {
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
    },
  })
  if (diagnostics?.length)
    throw new Error(
      ts.flattenDiagnosticMessageText(diagnostics[0].messageText, '\n'),
    )
  return outputText
}

// Convert public fixtures into positional arguments independently of object key order.
function invocation(id: string) {
  switch (id) {
    case '0001':
      return 'solve(input.nums,input.target)'
    case '0002':
      return `(() => {
 const list = values => values.reduceRight((next,value)=>new exports.ListNode(value,next),null)
 const values = []
 for(let p=solve(list(input.list1),list(input.list2));p;p=p.next) values.push(p.value)
 return values
 })()`
    case '0004':
      return 'solve(input.nums1,input.nums2)'
    case '0242':
    case '0392':
      return 'solve(input.s,input.t)'
    case '0283':
      return '(solve(input),input)'
    case '0792':
      return 'solve(input.s,input.words)'
    default:
      return 'solve(input)'
  }
}

export async function run(
  { id, source, cases }: Job,
  report: (result: Result) => void,
) {
  const vm = await engine
  const compiled = compile(source)
  for (const item of cases) {
    // Each call creates a fresh guest runtime. No browser functions cross into the guest.
    const script = `(() => {
 const logs = []
 const console = {log(...args) { if(logs.length<30) logs.push(args.map(a=>typeof a==='string'?a:JSON.stringify(a)).join(' ').slice(0,500)) }}
 const exports = {}
 ;(function(exports,console){\n${compiled}\n})(exports,console)
 const solve = exports.default
 const input = ${JSON.stringify(item.input)}
 const actual = ${invocation(id)}
 return JSON.stringify({actual:JSON.stringify(actual),logs})
 })()`
    const start = performance.now()
    try {
      const raw = vm.evalCode(script, {
        memoryLimitBytes: 32 * 1024 * 1024,
        maxStackSizeBytes: 512 * 1024,
        shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 1200),
      })
      const ms = performance.now() - start
      if (typeof raw !== 'string' || raw.length > 100000)
        throw new Error('Invalid or oversized output')
      const data: unknown = JSON.parse(raw)
      if (
        !data ||
        typeof data !== 'object' ||
        !('logs' in data) ||
        !Array.isArray(data.logs) ||
        !data.logs.every((line) => typeof line === 'string')
      )
        throw new Error('Invalid result')
      const actual =
        'actual' in data && typeof data.actual === 'string'
          ? data.actual
          : 'undefined'
      report({
        actual,
        logs: data.logs,
        passed: actual === JSON.stringify(item.expected),
        ms,
      })
    } catch (error) {
      const message =
        typeof error === 'object' &&
        error !== null &&
        'message' in error &&
        typeof error.message === 'string'
          ? error.message
          : typeof error === 'string'
            ? error
            : 'Runtime error'
      report({
        error: message.slice(0, 500),
        timedOut: message === 'interrupted',
        passed: false,
        logs: [],
        ms: performance.now() - start,
      })
    }
  }
}
