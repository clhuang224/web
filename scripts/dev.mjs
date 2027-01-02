import { spawn } from 'node:child_process'

const run = (args) =>
  spawn('pnpm', args, { stdio: 'inherit', shell: process.platform === 'win32' })
for (const command of [
  'generate',
  'generate:font',
  'build:styles',
  'build:playground',
]) {
  const preparation = run(['run', command])
  const exitCode = await new Promise((resolve) =>
    preparation.on('exit', resolve),
  )
  if (exitCode !== 0) process.exit(Number(exitCode) || 1)
}
const children = [
  run(['run', 'generate:content', '--watch']),
  run([
    'exec',
    'unocss',
    'src/**/*.vue',
    '-c',
    'uno.config.ts',
    '-o',
    'src/styles/uno.css',
    '--watch',
  ]),
  run(['run', 'dev:lynx']),
  run(['run', 'dev:host']),
  run(['run', 'dev:guide']),
]
function stop() {
  for (const child of children) child.kill('SIGTERM')
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
for (const child of children)
  child.on('exit', (code) => {
    if (code) {
      stop()
      process.exitCode = code
    }
  })
