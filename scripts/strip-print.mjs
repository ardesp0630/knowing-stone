import fs from 'node:fs'

const file = 'src/App.tsx'
const lines = fs.readFileSync(file, 'utf8').split('\n')
// Remove the print cross-section block, its data and its nav entry (1-indexed, inclusive).
const drop = (from, to) => { for (let i = from; i <= to; i++) lines[i - 1] = null }
drop(87, 95)
drop(165, 199)
lines[103] = null // nav item for #print
const out = lines.filter(line => line !== null).join('\n')
fs.writeFileSync(file, out)
console.log('remaining lines', out.split('\n').length)