import fs from 'node:fs'

// 1. Drop the scenes section (it reuses the author's photographs the user vetoed)
//    and renumber the info section.
{
  const file = 'src/App.tsx'
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  for (let i = 155; i <= 175; i++) lines[i - 1] = null
  const text = lines.filter(line => line !== null).join('\n').replace('04 / 作品信息', '03 / 作品信息')
  fs.writeFileSync(file, text)
  console.log('App.tsx lines', text.split('\n').length)
}

// 2. The lightbox lost its only trigger; drop the dialog state so nothing dangles.
{
  const file = 'src/App.tsx'
  let text = fs.readFileSync(file, 'utf8')
  console.log('has lightbox', text.includes('lightbox'))
}

// 3. Remove the print / scene assertions from the browser test.
{
  const file = 'tests/browser.mjs'
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  for (let i = 27; i <= 32; i++) lines[i - 1] = null
  fs.writeFileSync(file, lines.filter(line => line !== null).join('\n'))
  console.log('browser.mjs updated')
}