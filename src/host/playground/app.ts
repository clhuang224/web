import { labels } from '../../content/playground/labels'
import { temporaryCases } from '../../content/playground/samples'
import type { Fixture, Job, Result } from './runner'
import type { editor } from 'monaco-editor/esm/vs/editor/editor.api.js'

const query = new URLSearchParams(location.search)
const lang = query.get('lang')
const locale = lang === 'ja' || lang === 'en' ? lang : 'zh-TW'
document.documentElement.lang = locale
const t = labels[locale]
function get<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T
}
const solution = get<HTMLSelectElement>('solution')
const test = get<HTMLSelectElement>('case')
const plain = get<HTMLTextAreaElement>('plain')
const mode = get<HTMLButtonElement>('mode')
const run = get<HTMLButtonElement>('run')
const reset = get<HTMLButtonElement>('reset')
const status = get('status')
const results = get('results')
const container = get('editor')
let instance: editor.IStandaloneCodeEditor | undefined
let worker: Worker | undefined
let deadline: number
let drafts: string[] = []
let sources: string[] = []
let fixtures: Fixture[] = []
const id = query.get('id') ?? ''
function read() {
  return instance?.getValue() ?? plain.value
}
function set(code: string) {
  plain.value = code
  instance?.setValue(code)
}
function append(parent: HTMLElement, tag: string, text: string, style = '') {
  const el = document.createElement(tag)
  el.textContent = text
  el.className = style
  parent.append(el)
}
function show(item: Fixture, result?: Result) {
  const box = document.createElement('article')
  if (result)
    append(
      box,
      'strong',
      `${result.timedOut ? t.timeout : result.error ? t.error : result.passed ? t.pass : t.fail} · ${result.ms.toFixed(2)} ms`,
      result.passed ? 'pass' : 'fail',
    )
  const field = (name: string, value: string) => {
    append(box, 'small', name)
    append(box, 'pre', value.length > 1500 ? value.slice(0, 1500) + '…' : value)
  }
  field(t.input, JSON.stringify(item.input))
  field(t.expected, JSON.stringify(item.expected))
  if (result) {
    if (!result.timedOut) field(t.actual, result.error ?? result.actual ?? '')
    if (result.logs.length) field(t.console, result.logs.join('\n'))
  }
  results.append(box)
}
function stop(message = '') {
  clearTimeout(deadline)
  worker?.terminate()
  worker = undefined
  run.textContent = t.run
  status.textContent = message
}
function preview() {
  stop()
  results.replaceChildren()
  show(fixtures[test.selectedIndex])
}
function execute() {
  if (worker) {
    stop()
    return
  }
  const item = fixtures[test.selectedIndex]
  results.replaceChildren()
  status.textContent = t.running
  run.textContent = t.stop
  try {
    const current = new Worker('./worker.js', { type: 'module' })
    worker = current
    deadline = window.setTimeout(() => stop(t.timeout), 15000)
    current.onerror = () => {
      if (current === worker) stop(t.error)
    }
    current.onmessage = ({
      data,
    }: MessageEvent<{ result?: Result; error?: string; done?: boolean }>) => {
      if (current !== worker) return
      if (data.error) {
        stop(t.error + '\n' + data.error)
        return
      }
      if (data.done) {
        stop()
        return
      }
      if (data.result) {
        show(item, data.result)
      }
    }
    current.postMessage({ id, source: read(), cases: [item] } satisfies Job)
  } catch {
    stop(t.error)
  }
}
function updateMode() {
  mode.title = instance ? t.plain : 'Monaco'
  mode.setAttribute('aria-label', mode.title)
  get<HTMLImageElement>('mode-icon').src = instance
    ? './file-text-line.svg'
    : './code-s-slash-line.svg'
}
async function toggleEditor() {
  if (instance) {
    plain.value = instance.getValue()
    const model = instance.getModel()
    instance.dispose()
    model?.dispose()
    instance = undefined
    plain.hidden = false
    container.hidden = true
    updateMode()
    return
  }
  mode.disabled = true
  try {
    const [{ mount }] = await Promise.all([
      import('./monaco'),
      document.fonts.load('15px "Fira Code"').catch(() => []),
    ])
    container.hidden = false
    instance = mount(container, plain.value, execute)
    plain.hidden = true
    instance.layout()
    updateMode()
    instance.onDidChangeModelContent(preview)
  } catch {
    container.hidden = true
    plain.hidden = false
    updateMode()
  } finally {
    mode.disabled = false
  }
}

async function start() {
  if (!/^\d{4}$/.test(id)) throw new Error('Unknown problem')
  const response = await fetch('./' + id + '.json')
  if (!response.ok) throw new Error(String(response.status))
  const problem: {
    title: string
    solutions: { name: string; code: string }[]
    cases: Fixture[]
  } = await response.json()
  fixtures = [...temporaryCases(id, locale), ...problem.cases]
  if (!fixtures.length) throw new Error('Missing test cases for ' + id)
  sources = problem.solutions.map((s) => s.code)
  drafts = [...sources]
  get('title').textContent = id + ' · ' + problem.title
  get('case-label').textContent = t.cases
  get('solution-label').textContent = t.solution
  updateMode()
  get('licenses').textContent = t.licenses
  reset.title = t.reset
  reset.setAttribute('aria-label', t.reset)
  problem.solutions.forEach((s) => solution.add(new Option(s.name + '.ts')))
  fixtures.forEach((c) => test.add(new Option(c.name)))
  let index = 0
  solution.onchange = () => {
    drafts[index] = read()
    index = solution.selectedIndex
    set(drafts[index])
    preview()
  }
  reset.onclick = () => {
    set(sources[index])
    preview()
  }
  plain.oninput = preview
  test.onchange = preview
  mode.onclick = toggleEditor
  run.onclick = execute
  set(sources[0])
  preview()
  if (!matchMedia('(pointer:coarse)').matches) await toggleEditor()
}
start().catch((error) => {
  console.error(error)
  status.textContent = t.loadError
})
