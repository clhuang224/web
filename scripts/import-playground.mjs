import { execFileSync, spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import {
  mkdir,
  mkdtemp,
  rm,
  copyFile,
  readdir,
  readFile,
  writeFile,
} from 'node:fs/promises'
import { join } from 'node:path'
import ts from 'typescript'
import {
  newQuickJSWASMModuleFromVariant,
  shouldInterruptAfterDeadline,
} from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-singlefile-browser-release-sync'

const revision = '33c406bfa0c9ac7a83cffce5c38ce0a289448fe0'
const remote = 'https://github.com/clhuang224/leetcode-note.git'
const destination = 'src/content/generated'

async function extractNotes(directory) {
  const cache = 'node_modules/.cache/leetcode-note.git'
  const hasRevision = (repo) =>
    spawnSync('git', ['-C', repo, 'cat-file', '-e', revision + '^{commit}'])
      .status === 0
  const repo = hasRevision('../leetcode-note') ? '../leetcode-note' : cache
  if (!hasRevision(repo)) {
    execFileSync('git', ['init', '--bare', '--quiet', cache])
    execFileSync('git', ['-C', cache, 'fetch', '--depth=1', remote, revision])
  }
  const archive = execFileSync(
    'git',
    ['-C', repo, 'archive', revision, 'src', 'LICENSE'],
    { maxBuffer: 32 * 1024 * 1024 },
  )
  execFileSync('tar', ['-xf', '-', '-C', directory], { input: archive })
}

const directory = await mkdtemp(join(tmpdir(), 'playground-'))
try {
  await extractNotes(directory)
  await mkdir(destination, { recursive: true })
  await generate(join(directory, 'src'))
  await copyFile(
    join(directory, 'LICENSE'),
    join(destination, 'leetcode-license.txt'),
  )
} finally {
  await rm(directory, { recursive: true, force: true })
}

async function generate(root) {
  const engine = await newQuickJSWASMModuleFromVariant(variant)
  const read = (file) => readFile(join(root, file), 'utf8')
  const field = (object, key) => {
    const node = object.properties.find(
      (p) => ts.isPropertyAssignment(p) && p.name.getText() === key,
    )
    if (!node) throw new Error('Missing ' + key)
    return node.initializer
  }
  const literal = (object, key) => {
    const node = field(object, key)
    if (!ts.isStringLiteral(node))
      throw new Error('Expected string literal for ' + key)
    return node.text
  }

  // Only materialize selected data expressions. Never import a test suite or its callbacks.
  function value(node) {
    const js = ts.transpileModule('JSON.stringify((' + node.getText() + '))', {
      compilerOptions: { target: ts.ScriptTarget.ES2022 },
    }).outputText
    return JSON.parse(
      engine.evalCode(js, {
        memoryLimitBytes: 16 * 1024 * 1024,
        shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 500),
      }),
    )
  }
  const problems = []
  for (const dir of (await readdir(root))
    .filter((name) => /^\d{4}-[a-z0-9-]+$/.test(name))
    .sort()) {
    const id = dir.slice(0, 4),
      slug = dir.slice(5)
    const file = join(dir, slug + '.test.ts')
    const tree = ts.createSourceFile(
      file,
      await read(file),
      ts.ScriptTarget.Latest,
      true,
    )
    const call = tree.statements.find(
      (s) =>
        ts.isExpressionStatement(s) &&
        ts.isCallExpression(s.expression) &&
        s.expression.expression.getText() === 'runTest',
    )
    const config = call.expression.arguments[0]
    if (Number(field(config, 'id').getText()) !== Number(id))
      throw new Error(dir)
    const cases = field(config, 'cases')
      .elements.filter((c) => !/example/i.test(literal(c, 'name')))
      .map((c) => ({
        name: literal(c, 'name'),
        input: value(field(c, 'input')),
        expected: value(field(c, 'expected')),
      }))
    const solutions = []
    for (const name of (await readdir(join(root, dir, 'solutions')))
      .filter((n) => n.endsWith('.ts'))
      .sort()) {
      let code = await read(join(dir, 'solutions', name))
      if (id === '0002')
        code = code.replace(
          "import { ListNode } from '../../utils/list-node'",
          (await read('utils/list-node.ts'))
            .split('export function arrayToList')[0]
            .trimEnd(),
        )
      solutions.push({ name: name.slice(0, -3), code })
    }
    problems.push({
      id,
      slug,
      title: literal(config, 'title'),
      difficulty: literal(config, 'difficulty'),
      solutions,
      cases,
    })
  }
  if (
    !problems.length ||
    new Set(problems.map((p) => p.id)).size !== problems.length
  )
    throw new Error('Missing or duplicate problems')
  await writeFile(
    join(destination, 'playground.json'),
    JSON.stringify(problems),
  )
  console.log(
    problems.length,
    'problems,',
    problems.flatMap((p) => p.solutions).length,
    'solutions,',
    problems.flatMap((p) => p.cases).length,
    'public cases',
  )
  const catalog = problems.map(
    ({ id, slug, title, difficulty, solutions }) => ({
      id,
      slug,
      title,
      difficulty,
      methods: solutions.map(({ name }) => name),
    }),
  )
  await writeFile(join(destination, 'problems.json'), JSON.stringify(catalog))
}
