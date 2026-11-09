import { type ComponentType } from 'react'
import { blogPosts } from './data/blog'
import { projects } from './data/projects'

export type PageMeta = {
  title: string
  description: string
  ogType?: 'website' | 'article'
  noindex?: boolean
  schema?: Record<string, unknown>
}

// Keys are literal source paths — identical in the client and SSR builds.
// Typing `file` as `keyof typeof pageModules` makes tsc reject stale paths.
//
// Eager, not lazy: React cannot hydrate a Suspense boundary against markup that
// was prerendered from the resolved component — it discards the server HTML and
// shows the fallback instead. Every page is a static import so the client picks
// up the prerendered markup untouched.
export const pageModules = import.meta.glob<{ default: ComponentType<Record<string, unknown>> }>(
  './pages/**/*.tsx',
  { eager: true },
)

export type PageKey = keyof typeof pageModules

export type RouteDef = {
  path: string
  file: PageKey
  meta: PageMeta
  props?: Record<string, unknown>
}

export const pages: Record<PageKey, ComponentType<Record<string, unknown>>> = Object.fromEntries(
  Object.entries(pageModules).map(([key, module]) => [key, module.default]),
) as Record<PageKey, ComponentType<Record<string, unknown>>>

const SITE_NAME = 'Syifa Fauziyah Arizal'

function blogMeta(post: (typeof blogPosts)[number]): PageMeta {
  return {
    title: `${post.title} — ${SITE_NAME}`,
    description: post.excerpt,
    ogType: 'article',
  }
}

// Maps a blog URL path to its source file, e.g.
// '/blog/days-challenge/day1' -> './pages/blog/days-challenge/day1Page.tsx'
// Solution posts are not mechanically derivable ('js2-solutions' lives in js2SolutionPage.tsx),
// so they are listed explicitly.
const BLOG_FILE_OVERRIDES: Record<string, PageKey> = {
  '/blog/js-modul/js2-solutions': './pages/blog/js-modul/js2SolutionPage.tsx',
  '/blog/js-modul/js3-solutions': './pages/blog/js-modul/js3SolutionPage.tsx',
  '/blog/js-modul/js4-solutions': './pages/blog/js-modul/js4SolutionPage.tsx',
  '/blog/js-modul/js5-solutions': './pages/blog/js-modul/js5SolutionPage.tsx',
  '/blog/js-modul/js6-solutions': './pages/blog/js-modul/js6SolutionPage.tsx',
}

function blogFileFor(path: string): PageKey {
  const override = BLOG_FILE_OVERRIDES[path]
  if (override) return override

  const slug = path.replace(/^\/blog\//, '')
  const dir = slug.split('/')[0]
  const name = slug.split('/')[1]
  return `./pages/blog/${dir}/${name}Page.tsx` as PageKey
}

export const routes: RouteDef[] = [
  {
    path: '/',
    file: './pages/HomePage.tsx',
    meta: {
      title: `${SITE_NAME} – Front End Developer | React & TypeScript`,
      description:
        'Syifa Arizal is a Front End Developer specializing in React, TypeScript, and modern web development. View her portfolio of 11 real-world projects built for impact.',
      ogType: 'website',
    },
  },
  {
    path: '/projects',
    file: './pages/projects/ProjectsPage.tsx',
    meta: {
      title: `Projects — ${SITE_NAME}`,
      description:
        'A showcase of 11 real-world products built with React, TypeScript, and Tailwind CSS — including e-commerce platforms, AI tools, PWA catalogs, and hospitality systems.',
      ogType: 'website',
    },
  },
  {
    path: '/blog',
    file: './pages/blog/BlogPage.tsx',
    meta: {
      title: `Blog — ${SITE_NAME}`,
      description:
        'Writing notes, coding challenges, and frontend lessons — daily JavaScript challenges plus HTML, CSS, and JavaScript module notes.',
      ogType: 'website',
    },
  },
  ...projects.map((project): RouteDef => {
    return {
      path: `/projects/${project.slug}`,
      file: './pages/projects/ProjectPage.tsx',
      props: { slug: project.slug },
      meta: {
        title: `${project.title} — Case Study | ${SITE_NAME}`,
        description: project.detail.overview.slice(0, 155),
        ogType: 'article',
      },
    }
  }),
  ...blogPosts.map((post): RouteDef => {
    return {
      path: post.path,
      file: blogFileFor(post.path) as PageKey,
      meta: blogMeta(post),
    }
  }),
]

export function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/'
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

export function matchRoute(pathname: string): RouteDef | undefined {
  const normalized = normalizePath(pathname)
  return routes.find((route) => route.path === normalized)
}
