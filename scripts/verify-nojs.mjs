// Verifies the prerendered HTML still contains crawlable content when JavaScript
// is disabled — the case a crawler sees.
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

async function readRoutes() {
  const sitemap = await readFile(path.join(distDir, 'sitemap.xml'), 'utf-8')
  return [...sitemap.matchAll(/<loc>[^<]*<\/loc>/g)].map((match) =>
    match[0].replace(/<\/?loc>/g, '').replace(/^https?:\/\/[^/]+/, '') || '/',
  )
}

async function main() {
  const port = 4601
  const server = await serve(port)
  const browser = await chromium.launch()
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()

  let failures = 0

  for (const route of await readRoutes()) {
    await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'load' })

    const stats = await page.evaluate(() => {
      const text = (document.body.innerText || '').replace(/\s+/g, ' ').trim()
      const loader = document.querySelector('[aria-label="Skip loading animation"]')
      const loaderVisible = loader
        ? getComputedStyle(loader).display !== 'none'
        : false
      const hidden = [...document.querySelectorAll('.scroll-reveal, .scroll-reveal-stagger > *')].filter(
        (node) => getComputedStyle(node).opacity === '0',
      ).length

      return {
        textLength: text.length,
        h1Count: document.querySelectorAll('h1').length,
        h1Text: document.querySelector('h1')?.innerText?.trim() ?? '',
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
        loaderVisible,
        hiddenCount: hidden,
      }
    })

    const problems = []
    if (stats.textLength < 400) problems.push(`only ${stats.textLength} chars of text`)
    if (stats.h1Count !== 1) problems.push(`${stats.h1Count} h1 elements`)
    if (!stats.title) problems.push('no title')
    if (!stats.description) problems.push('no meta description')
    if (!stats.canonical) problems.push('no canonical')
    if (stats.loaderVisible) problems.push('loading screen still visible')
    if (stats.hiddenCount > 0) problems.push(`${stats.hiddenCount} elements at opacity 0`)

    if (problems.length > 0) {
      failures++
      console.log(`FAIL ${route}`)
      console.log(`     ${problems.join('; ')}`)
    } else {
      console.log(`OK   ${route}  text=${stats.textLength} h1="${stats.h1Text}"`)
    }
  }

  console.log(`\n${failures === 0 ? 'All routes readable without JavaScript' : `${failures} route(s) failed`}`)

  await browser.close()
  server.close()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
