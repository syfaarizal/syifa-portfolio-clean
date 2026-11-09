// Converts the oversized PNGs in assets-src/ into WebP under public/assets/.
//
// The PNG originals live outside public/ so the deploy ships only the optimized
// output (2.6MB per image down to ~80kB). They are not tracked in git — restore
// them from history with:
//   git show HEAD~1:public/assets/syifa-card.png > assets-src/syifa-card.png
// (repeat per file), or re-download the originals.
import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceDir = path.join(rootDir, 'assets-src')
const assetsDir = path.join(rootDir, 'public', 'assets')

// Max width per group — anything larger is never displayed at that size.
const TARGETS = [
  { dir: 'projects', width: 1200 },
  { dir: 'blog', width: 1000 },
]

const HERO_WIDTH = 1200
const OG_WIDTH = 1200
const OG_HEIGHT = 630

async function convert(filePath, width, outPath) {
  const before = (await stat(filePath)).size
  await sharp(filePath)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 82, effort: 6 })
    .toFile(outPath)
  const after = (await stat(outPath)).size
  const pct = Math.round((1 - after / before) * 100)
  console.log(
    `  ${path.basename(outPath)}  ${(before / 1024).toFixed(0)}kB -> ${(after / 1024).toFixed(0)}kB (-${pct}%)`,
  )
  return outPath
}

async function buildOgImage() {
  // The card photo is the strongest portrait asset; composite it onto a burgundy
  // canvas so the OG card reads as a designed image rather than a raw screenshot.
  const source = path.join(sourceDir, 'syifa-card.png')
  const outPath = path.join(assetsDir, 'og-image.png')

  const portrait = await sharp(source)
    .resize({ height: OG_HEIGHT, withoutEnlargement: true })
    .toBuffer()

  const portraitMeta = await sharp(portrait).metadata()
  const offset = Math.round((OG_WIDTH - portraitMeta.width) / 2)

  const svg = Buffer.from(
    `<svg width="${OG_WIDTH}" height="${OG_HEIGHT}">
       <defs>
         <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
           <stop offset="0%" stop-color="#7A0F16"/>
           <stop offset="100%" stop-color="#3D070B"/>
         </linearGradient>
       </defs>
       <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#bg)"/>
       <text x="60" y="330" font-family="Georgia, serif" font-size="62" font-weight="bold" fill="#FFFFFF">Syifa Fauziyah Arizal</text>
       <text x="60" y="392" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#E8C7CD">Front End Developer</text>
       <text x="60" y="452" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#E8C7CD">React &#183; TypeScript &#183; Tailwind CSS</text>
       <rect x="60" y="500" width="120" height="4" fill="#FFFFFF"/>
       <text x="60" y="560" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#FFFFFF">syifaarizal.my.id</text>
     </svg>`,
  )

  await sharp(svg)
    .composite([{ input: portrait, top: 0, left: Math.max(0, offset) }])
    .png({ quality: 90, compressionLevel: 9 })
    .toFile(outPath)

  console.log(`  og-image.png  ${(await stat(outPath)).size / 1024} kB`)
  return outPath
}

async function main() {
  const written = []

  for (const target of TARGETS) {
    const dir = path.join(sourceDir, target.dir)
    if (!(await stat(dir).catch(() => null))) continue

    await mkdir(path.join(assetsDir, target.dir), { recursive: true })
    for (const file of await readdir(dir)) {
      if (!/\.png$/i.test(file)) continue
      const source = path.join(dir, file)
      const outPath = path.join(assetsDir, target.dir, file.replace(/\.png$/i, '.webp'))
      written.push(await convert(source, target.width, outPath))
    }
  }

  for (const file of ['syifa-card.png', 'gambar-syifa-nobg.png', 'logo-libr.png']) {
    const source = path.join(sourceDir, file)
    if (!(await stat(source).catch(() => null))) continue
    const outPath = path.join(assetsDir, file.replace(/\.png$/i, '.webp'))
    const width = file === 'logo-libr.png' ? 256 : HERO_WIDTH
    written.push(await convert(source, width, outPath))
  }

  // Favicons — a 32px PNG for modern browsers plus a 256px PNG as the fallback
  // for clients that reject WebP icons.
  const faviconSource = path.join(sourceDir, 'logo-libr.png')
  if (await stat(faviconSource).catch(() => null)) {
    for (const size of [32, 256]) {
      const outPath = path.join(assetsDir, size === 32 ? 'favicon-32.png' : 'logo-libr.png')
      await sharp(faviconSource).resize({ width: size }).png({ compressionLevel: 9 }).toFile(outPath)
      console.log(`  ${path.basename(outPath)}  ${(await stat(outPath)).size / 1024} kB`)
      written.push(outPath)
    }
  }

  written.push(await buildOgImage())

  console.log(`[optimize-images] ${written.length} files written`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
