// Loads every prerendered route in a real browser and reports console errors,
// hydration warnings, and whether the prerendered markup survived.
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
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.pdf': 'application/pdf',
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

// Routes are read from the generated sitemap so the check always covers exactly
// the pages that were prerendered. (CLI args are unusable here — Git Bash
// rewrites slash-prefixed arguments into Windows paths.)
async function readRoutes() {
  const sitemap = await readFile(path.join(distDir, 'sitemap.xml'), 'utf-8')
  return [...sitemap.matchAll(/<loc>[^<]*<\/loc>/g)].map((match) =>
    match[0].replace(/<\/?loc>/g, '').replace(/^https?:\/\/[^/]+/, '') || '/',
  )
}

async function main() {
  const port = 4599
  const server = await serve(port)
  const browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()

  const problems = []

  page.on('console', (message) => {
    const text = message.text()
    if (message.type() === 'error' || /hydrat|did not match|Warning:/i.test(text)) {
      problems.push(`[console:${message.type()}] ${text}`)
    }
  })
  page.on('pageerror', (error) => {
    problems.push(`[pageerror] ${error.message}`)
  })

  for (const route of await readRoutes()) {
    const before = problems.length
    await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(600)

    const stats = await page.evaluate(() => {
      const root = document.getElementById('root')
      return {
        rootChildren: root ? root.children.length : 0,
        h1Count: document.querySelectorAll('h1').length,
        textLength: (document.body.innerText || '').trim().length,
        title: document.title,
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
      }
    })

    const routeProblems = problems.slice(before)
    const status = routeProblems.length === 0 && stats.h1Count === 1 ? 'OK ' : 'FAIL'
    console.log(`${status} ${route}`)
    console.log(`     h1=${stats.h1Count} text=${stats.textLength} rootChildren=${stats.rootChildren}`)
    console.log(`     title="${stats.title}"`)
    console.log(`     canonical=${stats.canonical}`)
    for (const problem of routeProblems) {
      console.log(`     ${problem.split('\n')[0]}`)
    }
  }

  await browser.close()
  server.close()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
