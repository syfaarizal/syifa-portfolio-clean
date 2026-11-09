import { SITE_URL, SITE_NAME, PERSON_SCHEMA, WEBSITE_SCHEMA } from './seo'
import { projects } from './data/projects'
import type { PageMeta } from './routes'

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function jsonLd(data: unknown): string {
  return JSON.stringify(data)
}

export function buildHeadTags(meta: PageMeta, path: string): string {
  const url = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
  const isHome = path === '/'

  const robots = meta.noindex
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

  const tags: string[] = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="en" href="${url}" />`,
    `<meta property="og:type" content="${meta.ogType ?? 'website'}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:image" content="${SITE_URL}/assets/og-image.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:url" content="${url}" />`,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${SITE_URL}/assets/og-image.png" />`,
  ]

  if (isHome) {
    tags.push(
      `<script type="application/ld+json">${jsonLd(PERSON_SCHEMA)}</script>`,
      `<script type="application/ld+json">${jsonLd(WEBSITE_SCHEMA)}</script>`,
    )
  }

  if (path === '/projects') {
    tags.push(`<script type="application/ld+json">${jsonLd(projectListSchema())}</script>`)
  }

  if (path.startsWith('/projects/')) {
    const project = projects.find((item) => `/projects/${item.slug}` === path)
    if (project) {
      tags.push(`<script type="application/ld+json">${jsonLd(projectSchema(project, url))}</script>`)
    }
  }

  if (meta.ogType === 'article') {
    tags.push(`<script type="application/ld+json">${jsonLd(articleSchema(meta, url))}</script>`)
  }

  return tags.join('\n    ')
}

function projectListSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${SITE_NAME} – Project Portfolio`,
    url: `${SITE_URL}/projects`,
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: project.title,
      url: `${SITE_URL}/projects/${project.slug}`,
    })),
  }
}

function projectSchema(
  project: (typeof projects)[number],
  url: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.detail.overview,
    url,
    image: `${SITE_URL}${project.img}`,
    dateCreated: project.year,
    keywords: project.tags.join(', '),
    genre: project.category,
    creator: {
      '@type': 'Person',
      name: SITE_NAME,
      url: SITE_URL,
    },
  }
}

function articleSchema(meta: PageMeta, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: meta.title,
    description: meta.description,
    url,
    mainEntityOfPage: url,
    author: {
      '@type': 'Person',
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Person',
      name: SITE_NAME,
      url: SITE_URL,
    },
  }
}
