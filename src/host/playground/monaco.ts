import {
  editor,
  KeyCode,
  KeyMod,
} from 'monaco-editor/esm/vs/editor/editor.api.js'
import 'monaco-editor/esm/vs/editor/editor.all.js'
import 'monaco-editor/esm/vs/basic-languages/typescript/typescript.contribution.js'
import 'monaco-editor/esm/vs/language/typescript/monaco.contribution.js'

self.MonacoEnvironment = {
  getWorker(_id, label) {
    return new Worker(
      label === 'typescript' ? './ts-worker.js' : './editor-worker.js',
      { type: 'module' },
    )
  },
}
editor.defineTheme('lynns', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '8CBDB6' },
    { token: 'keyword', foreground: 'FF9DA6' },
    { token: 'type', foreground: 'D8B8FF' },
    { token: 'identifier', foreground: 'E1F2EF' },
    { token: 'number', foreground: 'FFCC8A' },
    { token: 'string', foreground: '7BE4D4' },
  ],
  colors: {
    'editor.background': '#16252D',
    'editor.foreground': '#E1F2EF',
    'editorGutter.background': '#132129',
    'editorLineNumber.foreground': '#85ABA9',
    'editorLineNumber.activeForeground': '#84E6D5',
    'editor.lineHighlightBackground': '#203740',
    'editor.lineHighlightBorder': '#00000000',
    'editor.selectionBackground': '#375D66',
    'editor.inactiveSelectionBackground': '#304752',
    'editorCursor.foreground': '#FF9DA6',
    'editorIndentGuide.background1': '#2B444D',
    'editorIndentGuide.activeBackground1': '#598880',
  },
})

export function mount(element: HTMLElement, value: string, exec: () => void) {
  const instance = editor.create(element, {
    value,
    language: 'typescript',
    theme: 'lynns',
    fontLigatures: true,
    fontFamily:
      '"Fira Code", LynnNotes, Menlo, Consolas, "Liberation Mono", monospace',
    automaticLayout: true,
    minimap: { enabled: false },
    fontSize: 15,
    lineHeight: 25,
    wordWrap: 'on',
    lineNumbersMinChars: 3,
    scrollBeyondLastLine: false,
    padding: { top: 12 },
    tabSize: 2,
    ariaLabel: 'TypeScript',
    fixedOverflowWidgets: true,
    links: false,
    unicodeHighlight: { ambiguousCharacters: false, nonBasicASCII: false },
  })
  instance.addCommand(KeyMod.CtrlCmd | KeyCode.Enter, exec)
  return instance
}
