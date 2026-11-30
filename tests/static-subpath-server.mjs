// Minimal static server that mounts dist/ under a repository sub-path,
// exactly like https://<user>.github.io/<repo>/ on GitHub Pages.
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat, readFile } from 'node:fs/promises'
import { join, resolve, normalize, extname, dirname, sep } from 'node:path'
const root = resolve('dist')
const prefix = (process.env.PREFIX || '/jiangjieshi-studio').replace(/\/$/, '') + '/'
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml' }
const log = []
createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname)
  if (!pathname.startsWith(prefix)) { log.push('404 ' + pathname); res.writeHead(404).end('Not a repository asset'); return }
  let path = join(root, normalize(pathname.slice(prefix.length) || 'index.html'))
  if (!path.startsWith(root + sep) && path !== root) { res.writeHead(403).end('Forbidden'); return }
  if (!(await stat(path).catch(() => null))) {
    if (extname(path)) { log.push('404 ' + pathname); res.writeHead(404).end('Missing asset'); return }
    path = join(root, 'index.html')
  }
  log.push('200 ' + pathname)
  res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' })
  createReadStream(path).pipe(res)
}).listen(5199, () => console.log('subpath server: http://127.0.0.1:5199' + prefix))
process.on('SIGTERM', () => { require('node:fs').writeFileSync('tests/artifacts/subpath-requests.json', JSON.stringify(log)); process.exit(0) })