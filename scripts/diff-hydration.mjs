// Diffs the prerendered HTML against what the browser renders after hydration,
// to pinpoint exactly which text node mismatches.
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(rootDir, 'dist')

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
}

async function serve(port) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost')
    let filePath = path.join(distDir, decodeURIComponent(url.pathname))
    try {
      if ((await stat(filePath)).isDirectory()) filePath = path.join(filePath, 'index.html')
    } catch {
      filePath = path.join(distDir, 'index.html')
    }
    try {
      const body = await readFile(filePath)
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] ?? 'application/octet-stream' })
      res.end(body)
    } catch {
      res.writeHead(404)
      res.end('not found')
    }
  })
  await new Promise((resolve) => server.listen(port, resolve))
  return server
}

const route = process.env.ROUTE ?? '/blog/js-modul/js7'

async function main() {
  const port = 4600
  const server = await serve(port)
  const browser = await chromium.launch()
  const page = await browser.newPage()

  await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)

  const serverHtml = await readFile(path.join(distDir, route.replace(/^\//, ''), 'index.html'), 'utf-8')

  const browserHtml = await page.evaluate(() => {
    const root = document.getElementById('root')
    return root ? root.innerHTML : ''
  })

  const serverRootHtml = serverHtml.match(/<!--app:start-->([\s\S]*?)<!--app:end-->/)?.[1] ?? ''
  const serverInner = serverRootHtml.replace(/^<div id="root">/, '').replace(/<\/div>$/, '')

  // Compare text node sequences — a text mismatch shows up as a differing entry.
  const serverText = serverInner.replace(/<[^>]+>/g, '\n').split('\n').map((s) => s.trim()).filter(Boolean)
  const browserText = browserHtml.replace(/<[^>]+>/g, '\n').split('\n').map((s) => s.trim()).filter(Boolean)

  let shown = 0
  const max = Math.max(serverText.length, browserText.length)
  for (let i = 0; i < max; i++) {
    if (serverText[i] !== browserText[i]) {
      console.log(`--- mismatch at index ${i} ---`)
      console.log(`server : ${JSON.stringify(serverText[i])?.slice(0, 300)}`)
      console.log(`browser: ${JSON.stringify(browserText[i])?.slice(0, 300)}`)
      shown++
      if (shown >= 5) break
    }
  }
  if (shown === 0) console.log('No text mismatch found')

  await browser.close()
  server.close()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
