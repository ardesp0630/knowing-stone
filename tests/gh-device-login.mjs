// One-shot GitHub device authorization: user confirms the code in their own browser,
// this process waits for the token, creates the Pages repo, enables Pages and pushes.
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CLIENT_ID = process.env.GH_CLIENT_ID
const wait = ms => new Promise(r => setTimeout(r, ms))

if (CLIENT_ID) {
  const sleep = async () => { await wait(5000) }
  // gh CLI public client id supports the OAuth device flow for CLI use.
  const res = await fetch('https://github.com/login/device/code', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({ client_id: CLIENT_ID, scope: 'repo workflow admin:public_key' }),
  }).then(r => r.json())
  console.log('DEVICE', JSON.stringify(res))
}