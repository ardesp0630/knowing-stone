// GitHub device-flow login through the local proxy, then create the Pages repo,
// enable GitHub Actions Pages, and push this project.
import { execFileSync, execSync } from 'node:child_process'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'

const CLIENT_ID = '178c6fc778ccc68e1d6a'
const PROXY = 'http://127.0.0.1:7897'
const OWNER = 'ardesp0630'
const REPO = process.env.REPO_NAME || 'jiangjieshi'
const curl = (url, args = []) => execFileSync('curl.exe', ['-sS', '--proxy', PROXY, '--max-time', '60', ...args, url], { encoding: 'utf8' })
const curlJson = (url, args = []) => JSON.parse(curl(url, args))
const wait = ms => new Promise(r => setTimeout(r, ms))
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)

log('requesting device code')
const device = curlJson('https://github.com/login/device/code', ['-X', 'POST', '-H', 'accept: application/json', '-d', `client_id=${CLIENT_ID}&scope=repo%20workflow`])
if (!device.device_code) throw new Error('device code failed: ' + JSON.stringify(device))
console.log('CODE ' + device.user_code)
mkdirSync('tests/artifacts', { recursive: true })
writeFileSync('tests/artifacts/gh-device-code.txt', device.user_code)
execFileSync('cmd', ['/c', 'start', '', 'https://github.com/login/device'])

const deadline = Date.now() + 14 * 60 * 1000
let token
while (Date.now() < deadline) {
  let out
  try {
    out = curlJson('https://github.com/login/oauth/access_token', ['-X', 'POST', '-H', 'accept: application/json', '-d', `client_id=${CLIENT_ID}&device_code=${device.device_code}&grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Adevice_code`])
  } catch (error) { log('poll error, retrying', String(error.message).slice(0, 120)); await wait(8000); continue }
  if (out.access_token) { token = out.access_token; break }
  if (out.error === 'authorization_pending') { await wait(6000); continue }
  if (out.error === 'slow_down') { await wait(12000); continue }
  throw new Error('device flow failed: ' + JSON.stringify(out))
}
if (!token) throw new Error('authorization timed out')
log('token acquired')

const api = (path, extra = []) => curlJson('https://api.github.com' + path, ['-H', 'accept: application/vnd.github+json', '-H', `authorization: Bearer ${token}`, ...extra])
const body = (obj) => ['-H', 'content-type: application/json', '-d', JSON.stringify(obj)]
const apiStatus = (path, extra = []) => execFileSync('curl.exe', ['-sS', '-o', 'NUL', '-w', '%{http_code}', '--proxy', PROXY, '--max-time', '60', '-H', 'accept: application/vnd.github+json', '-H', `authorization: Bearer ${token}`, ...extra, 'https://api.github.com' + path], { encoding: 'utf8' })

const user = api('/user')
log('authorized as', user.login)
if (apiStatus(`/repos/${OWNER}/${REPO}`) === '200') log('repo exists')
else {
  const created = api('/user/repos', ['-X', 'POST', ...body({ name: REPO, description: '讲解石 · 它什么也没说，你却懂了 — 3D 产品站', homepage: `https://${OWNER}.github.io/${REPO}/`, private: false, has_issues: false, has_wiki: false })])
  log('repo created', created.full_name ?? JSON.stringify(created).slice(0, 200))
}
const pagesCode = apiStatus(`/repos/${OWNER}/${REPO}/pages`, ['-X', 'POST', ...body({ build_type: 'workflow' })])
log('pages enable status', pagesCode)

writeFileSync('.cache/gh-token.txt', token)
writeFileSync('tests/artifacts/gh-deploy.json', JSON.stringify({ owner: OWNER, repo: REPO, site: `https://${OWNER}.github.io/${REPO}/`, pagesCode }))
log('pushing')
execFileSync('node', ['tests/gh-push.mjs'], { stdio: 'inherit', env: { ...process.env, REPO_NAME: REPO } })
log('done')