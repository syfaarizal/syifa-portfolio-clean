import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const brands = require('@fortawesome/free-brands-svg-icons')
const solid = require('@fortawesome/free-solid-svg-icons')

const targets = {
  html5: brands.faHtml5,
  css3: brands.faCss3Alt,
  js: brands.faJs,
  github: brands.faGithub,
  cube: solid.faCube,
  question: solid.faQuestionCircle,
  copy: solid.faCopy,
  'arrow-left': solid.faArrowLeft,
  clock: solid.faClock,
  tags: solid.faTags,
  user: solid.faUser,
}

const entries = Object.entries(targets).map(([name, icon]) => {
  const path = Array.isArray(icon.icon) ? icon.icon[4] : icon.icon[4]
  return `  '${name}': {\n    path: '${path}',\n    viewBox: '0 0 ${icon.icon[0]} ${icon.icon[1]}',\n  },`
})

const out = `// Generated from @fortawesome/free-brands-svg-icons + @fortawesome/free-solid-svg-icons.
// Font Awesome Free 6 — icons licensed CC BY 4.0 (https://fontawesome.com/license/free).
// Regenerate with: node scripts/generate-icons.mjs

export type IconName =
${Object.keys(targets)
  .map((n) => `  | '${n}'`)
  .join('\n')}

export type IconPath = {
  path: string
  viewBox: string
}

export const iconPaths: Record<IconName, IconPath> = {
${entries.join('\n')}
}
`

writeFileSync(new URL('../src/components/icons/faPaths.ts', import.meta.url), out, 'utf8')
console.log('generated', Object.keys(targets).length, 'icons')
