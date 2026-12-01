// Serves the production build from dist/ on http://127.0.0.1:5188 with no internet
// needed: the page, the 3D models and the Draco decoder are all local files.
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..', 'dist')
const port = Number(process.env.PORT ?? 5188)

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
}

if (!existsSync(join(root, 'index.html'))) {
  console.error('dist/index.html 不存在，先运行：npm run build')
  process.exit(1)
}

const server = createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  let file = join(root, normalize(pathname).replace(/^([/\\])+/, ''))
  if (!file.startsWith(root)) { response.writeHead(403).end(); return }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) file = join(root, 'index.html')
  const type = types[extname(file).toLowerCase()] ?? 'application/octet-stream'
  const isHashed = /[\\/]assets[\\/]/.test(file)
  response.writeHead(200, {
    'Content-Type': type,
    'Cache-Control': isHashed ? 'public, max-age=31536000, immutable' : 'no-cache',
  })
  createReadStream(file).pipe(response)
})

server.listen(port, '127.0.0.1', () => {
  console.log(`讲解石 · 本地预览：http://127.0.0.1:${port}/`)
  console.log('离线可用。按 Ctrl + C 结束。')
})