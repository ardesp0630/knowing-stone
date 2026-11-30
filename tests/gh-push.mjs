// Push through the local proxy using gh-style askpass credentials read from the remote URL in memory.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const token = readFileSync('.cache/gh-token.txt', 'utf8').trim()
const owner = 'ardesp0630', repo = process.env.REPO_NAME || 'jiangjieshi'
const remote = `https://x-access-token:${token}@github.com/${owner}/${repo}.git`
const env = { ...process.env, HTTP_PROXY: 'http://127.0.0.1:7897', HTTPS_PROXY: 'http://127.0.0.1:7897', GIT_TERMINAL_PROMPT: '0' }
execFileSync('git', ['push', '-f', remote, 'HEAD:main'], { stdio: 'inherit', env })