import fs from 'node:fs'

const edits = [
  ['src/components/ModelExplorer.tsx', [
    ["setStatus('拖动旋转 · Ctrl + 滚轮缩放 · 右键平移')", "setStatus('拖动旋转 · 滚轮缩放 · 右键平移')"],
    ['拖动旋转，Ctrl 加滚轮缩放，右键平移；方向键旋转，Home 复位`)', '拖动旋转，滚轮缩放，右键平移；方向键旋转，Home 复位`)'],
    ["    // The wheel belongs to the page. Only Ctrl/⌘ + wheel zooms the model,\n    // so scrolling past the explorer never gets trapped in the canvas.\n    canvas.style.touchAction = 'pan-y'\n    const wheelGate = (event: WheelEvent) => { if (!event.ctrlKey && !event.metaKey) event.stopImmediatePropagation() }\n    canvas.addEventListener('wheel', wheelGate, { capture: true, passive: true })\n", "    // The stage is narrower than the shell, so the page keeps its own scroll gutters\n    // on both sides; the wheel over the model still zooms it.\n    canvas.style.touchAction = 'pan-y'\n"],
    ["canvas.removeEventListener('keydown', keyboard); canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('wheel', wheelGate, { capture: true })", "canvas.removeEventListener('keydown', keyboard); canvas.removeEventListener('webglcontextlost', lost)"],
    ['${colorName}配色，拖动旋转，Ctrl 加滚轮缩放，右键平移', '${colorName}配色，拖动旋转，滚轮缩放，右键平移'],
  ]],
  ['src/App.tsx', [
    ['滚轮默认滚动页面，按住 Ctrl 再滚动可缩放模型。', '在模型上滚动可以缩放，舞台两侧留白交给页面滚动。'],
    ['05 / 日常一角', '03 / 日常一角'],
    ['06 / 作品信息', '04 / 作品信息'],
  ]],
]
for (const [file, pairs] of edits) {
  let text = fs.readFileSync(file, 'utf8')
  for (const [from, to] of pairs) {
    if (!text.includes(from)) { console.log('MISS', file, from.slice(0, 40)); continue }
    text = text.replace(from, to)
  }
  fs.writeFileSync(file, text)
}
console.log('done')