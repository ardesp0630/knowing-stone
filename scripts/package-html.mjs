import { build } from 'vite'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const root = process.cwd()
const temp = resolve('.cache/build-temp'); mkdirSync(temp, { recursive: true }); process.env.TEMP = temp; process.env.TMP = temp
const mime = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', svg: 'image/svg+xml' }
const result = await build({
  configFile: resolve('vite.config.ts'),
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  plugins: [{ name: 'portable-images', enforce: 'pre', transform(code, id) {
    if (!id.endsWith('/src/lib/content.ts')) return
    return code.replace(/(['"])(\/images\/[^'"]+)\1/g, (_, quote, path) => {
      const ext = path.split('.').pop()
      return `${quote}data:${mime[ext]};base64,${readFileSync(resolve('public' + path)).toString('base64')}${quote}`
    })
  }}],
  build: { write: false, lib: { entry: resolve('src/main.tsx'), name: 'KnowingStone', formats: ['iife'] }, cssCodeSplit: false, rollupOptions: { output: { inlineDynamicImports: true } } }
})
const outputs = Array.isArray(result) ? result.flatMap(r => r.output) : result.output
const js = outputs.filter(o => o.type === 'chunk').map(o => o.code).join('\n').replace(/<\/script/gi, '<\\/script')
const css = outputs.filter(o => o.type === 'asset' && o.fileName.endsWith('.css')).map(o => o.source).join('\n')
const embedded = Object.fromEntries(['desktop', 'pendant'].map(name => [`/models/${name}.glb`, readFileSync(resolve(`public/models/${name}.glb`)).toString('base64')]))
const boot = `const embeddedModels=${JSON.stringify(embedded)};const nativeFetch=window.fetch.bind(window);window.fetch=(input,init)=>{const key=typeof input==='string'?input:'';if(embeddedModels[key]){const bytes=Uint8Array.from(atob(embeddedModels[key]),c=>c.charCodeAt(0));return Promise.resolve(new Response(bytes,{headers:{'Content-Type':'model/gltf-binary','Content-Length':String(bytes.length)}}));}return nativeFetch(input,init);};`
mkdirSync(resolve('delivery'), { recursive: true })
writeFileSync(resolve('delivery/讲解石-完整交互官网.html'), `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="讲解石：有些石头，懂的都懂。原作真实模型交互展示。"><title>讲解石 · 有些石头，懂的都懂。</title><style>${css}</style></head><body><div id="root"></div><script>${boot}\n${js}</script></body></html>`)
console.log('已生成 delivery/讲解石-完整交互官网.html')
