import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

// Keep esbuild's temporary output in this project's writable cache on Windows.
const temporary = resolve('.cache/build-temp')
mkdirSync(temporary, { recursive: true })
const env = { ...process.env, TEMP: temporary, TMP: temporary }
for (const args of [['node_modules/typescript/bin/tsc', '-b'], ['node_modules/vite/bin/vite.js', 'build']]) {
  const result = spawnSync(process.execPath, args, { env, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
