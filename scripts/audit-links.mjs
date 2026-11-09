// Checks that the prerendered HTML exposes crawlable links to every other route,
// and reports any internal link pointing at a page that was never prerendered.
import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(rootDir, 'dist')

async function collectHtml(dir, base = '') {
  const found = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === 'assets') continue
    const full = path.join(dir, entry.name)
    const relative = base ? `${base}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      found.push(...(await collectHtml(full, relative)))
    } else if (entry.name.endsWith('.html')) {
      found.push({ file: relative, html: await readFile(full, 'utf-8') })
    }
  }
  return found
}

function routeOf(file) {
  const dir = file.replace(/\/index\.html$/, '').replace(/index\.html$/, '')
  return dir === '' ? '/' : `/${dir}`
}

const pages = await collectHtml(distDir)

const routes = new Set(pages.map((page) => routeOf(page.file)))

const linkCounts = new Map()
const broken = []
const anchorOnly = []

for (const page of pages) {
  const from = routeOf(page.file)
  const html = page.html

  const anchors = [...html.matchAll(/<a\s[^>]*href="([^"]*)"[^>]*>/g)].map((match) => match[1])

  for (const href of anchors) {
    if (!href.startsWith('/')) continue
    if (href.startsWith('/#')) {
      anchorOnly.push(`${from} -> ${href}`)
      continue
    }

    const target = href.replace(/\/$/, '') || '/'
    linkCounts.set(target, (linkCounts.get(target) ?? 0) + 1)

    if (!routes.has(target)) {
      broken.push(`${from} -> ${href}`)
    }
  }
}

console.log(`Prerendered routes: ${routes.size}`)
console.log(`Internal links found: ${[...linkCounts.values()].reduce((a, b) => a + b, 0)}`)
console.log(`Distinct link targets: ${linkCounts.size}`)
console.log(`Broken internal links: ${broken.length}`)
for (const entry of broken.slice(0, 20)) console.log(`  BROKEN ${entry}`)

console.log(`Hash-only links (need JS to resolve): ${anchorOnly.length}`)
for (const entry of anchorOnly.slice(0, 10)) console.log(`  HASH ${entry}`)

const orphans = [...routes].filter((route) => route !== '/' && !linkCounts.has(route))
console.log(`Routes not linked from any other page: ${orphans.length}`)
for (const orphan of orphans) console.log(`  ORPHAN ${orphan}`)
