import { writeRemixIcons } from './lib/remix-icons.mjs'
import { build } from 'esbuild'
import {
  readdir,
  unlink,
  copyFile,
  readFile,
  writeFile,
} from 'node:fs/promises'
const outdir = '.playground/playground-assets'
const source = 'src/host/playground'
await writeRemixIcons(outdir, [
  'refresh-line',
  'file-text-line',
  'code-s-slash-line',
])
for (const name of await readdir(outdir)) {
  if (/^(?:\d{4}\.json|[\w.-]+\.(?:js|css|ttf)(?:\.LEGAL\.txt)?)$/.test(name))
    await unlink(outdir + '/' + name)
}
const problems = JSON.parse(
  await readFile('src/content/generated/playground.json', 'utf8'),
)
for (const p of problems) {
  if (!/^\d{4}$/.test(p.id) || p.cases.some((c) => /example/i.test(c.name)))
    throw new Error('Invalid playground snapshot')
  const { title, solutions, cases } = p
  await writeFile(
    outdir + '/' + p.id + '.json',
    JSON.stringify({ title, solutions, cases }),
  )
}
for (const file of ['index.html', 'style.css'])
  await copyFile(source + '/' + file, outdir + '/' + file)
await build({
  entryPoints: {
    app: source + '/app.ts',
    worker: source + '/worker.ts',
    'editor-worker': 'monaco-editor/esm/vs/editor/editor.worker.js',
    'ts-worker': 'monaco-editor/esm/vs/language/typescript/ts.worker.js',
  },
  bundle: true,
  format: 'esm',
  splitting: true,
  target: 'es2022',
  loader: { '.ttf': 'file' },
  outdir,
  minify: true,
  legalComments: 'linked',
})

await copyFile(
  'node_modules/@fontsource/fira-code/files/fira-code-latin-400-normal.woff2',
  outdir + '/fira-code.woff2',
)
const notices = [
  'leetcode-note',
  await readFile('src/content/generated/leetcode-license.txt', 'utf8'),
]
for (const path of [
  '@fontsource/fira-code/LICENSE',
  'monaco-editor/LICENSE',
  'monaco-editor/ThirdPartyNotices.txt',
  'typescript/LICENSE.txt',
  'typescript/ThirdPartyNoticeText.txt',
  'quickjs-emscripten-core/LICENSE',
  '@jitl/quickjs-singlefile-browser-release-sync/LICENSE',
]) {
  notices.push(path, await readFile('node_modules/' + path, 'utf8'))
}
await writeFile(outdir + '/licenses.txt', notices.join('\n\n'))
