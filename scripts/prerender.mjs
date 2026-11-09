import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(rootDir, 'dist')
const ssrEntry = path.join(rootDir, 'dist-ssr', 'entry-server.js')

const SITE_URL = 'https://www.syifaarizal.my.id'

const SEO_START = '<!--seo:start-->'
const SEO_END = '<!--seo:end-->'
const APP_START = '<!--app:start-->'
const APP_END = '<!--app:end-->'

function fail(message) {
  console.error(`\n[prerender] FAIL: ${message}\n`)
  process.exit(1)
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

async function main() {
  if (!existsSync(distDir)) fail('dist/ not found — run the client build first.')
  if (!existsSync(ssrEntry)) fail('dist-ssr/entry-server.js not found — run the SSR build first.')

  const { renderRoute, getRoutes, getHeadTags } = await import(
    pathToFileUrl(ssrEntry).href + `?t=${Date.now()}`
  )

  const routes = getRoutes()
  const template = await readFile(path.join(distDir, 'index.html'), 'utf-8')

  if (!template.includes(SEO_START) || !template.includes(SEO_END)) {
    fail('index.html is missing the <!--seo:start--> / <!--seo:end--> markers.')
  }
  if (!template.includes(APP_START) || !template.includes(APP_END)) {
    fail('index.html is missing the <!--app:start--> / <!--app:end--> markers.')
  }

  const seoBlockPattern = new RegExp(
    `${escapeRegExp(SEO_START)}[\\s\\S]*?${escapeRegExp(SEO_END)}`,
  )
  const appBlockPattern = new RegExp(
    `${escapeRegExp(APP_START)}[\\s\\S]*?${escapeRegExp(APP_END)}`,
  )

  const written = []
  const failures = []

  for (const route of routes) {
    let appHtml
    try {
      appHtml = await renderRoute(route.path)
    } catch (error) {
      failures.push(`${route.path}: render failed — ${error && error.message ? error.message : error}`)
      continue
    }

    const text = stripTags(appHtml)
    const h1Count = (appHtml.match(/<h1[\s>]/g) || []).length

    if (text.length < 400) {
      failures.push(`${route.path}: rendered only ${text.length} chars of text — content missing`)
      continue
    }
    if (h1Count !== 1) {
      failures.push(`${route.path}: rendered ${h1Count} <h1> elements (expected exactly 1)`)
      continue
    }

    const headTags = getHeadTags(route.path)
    // Replacement must be a function: page content can contain `$&` and other
    // `$`-sequences (e.g. `!@#$&quot;` in a code sample), which String.replace
    // would otherwise expand into the matched text and corrupt the markup.
    const page = template
      .replace(seoBlockPattern, () => `${SEO_START}\n    ${headTags}\n    ${SEO_END}`)
      .replace(
        appBlockPattern,
        () => `${APP_START}<div id="root">${appHtml}</div>${APP_END}`,
      )

    const outDir =
      route.path === '/' ? distDir : path.join(distDir, route.path.replace(/^\//, ''))
    await mkdir(outDir, { recursive: true })
    const outFile = path.join(outDir, 'index.html')
    await writeFile(outFile, page, 'utf-8')
    written.push({ path: route.path, file: outFile, chars: text.length })
  }

  if (failures.length > 0) {
    for (const failure of failures) console.error(`[prerender] ${failure}`)
    fail(`${failures.length} route(s) failed to prerender.`)
  }

  // Sitemap — generated from the route table so it can never drift from the built pages.
  const today = process.env.PRERENDER_DATE ?? new Date().toISOString().slice(0, 10)
  const urls = routes
    .map((route) => {
      const loc = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`
      const priority = route.path === '/' ? '1.0' : route.path.split('/').length <= 2 ? '0.8' : '0.6'
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`
    })
    .join('\n')
  await writeFile(
    path.join(distDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    'utf-8',
  )

  const totalChars = written.reduce((sum, item) => sum + item.chars, 0)
  console.log(`[prerender] ${written.length} routes prerendered, ${totalChars} chars of content`)
  console.log(`[prerender] sitemap: dist/sitemap.xml (${routes.length} urls)`)
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function pathToFileUrl(filePath) {
  const normalized = filePath.replace(/\\/g, '/')
  return new URL(`file:///${normalized.startsWith('/') ? normalized.slice(1) : normalized}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
