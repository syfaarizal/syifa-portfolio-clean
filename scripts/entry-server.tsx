import { renderToPipeableStream } from 'react-dom/server'
import { PassThrough } from 'node:stream'
import App from '../src/App'
import { routes } from '../src/routes'
import { buildHeadTags } from '../src/seo-tags'

export function renderRoute(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let settled = false

    const { pipe } = renderToPipeableStream(<App initialPath={path} />, {
      onAllReady() {
        const chunks: Buffer[] = []
        const stream = new PassThrough()

        stream.on('data', (chunk: Buffer) => chunks.push(chunk))
        stream.on('end', () => {
          if (settled) return
          settled = true
          resolve(Buffer.concat(chunks).toString('utf-8'))
        })
        stream.on('error', reject)

        pipe(stream)
      },
      onError(error) {
        if (settled) return
        settled = true
        reject(error)
      },
    })
  })
}

export function getRoutes() {
  return routes
}

export function getHeadTags(path: string): string {
  const route = routes.find((item) => item.path === path)
  if (!route) {
    throw new Error(`No route registered for path "${path}"`)
  }
  return buildHeadTags(route.meta, path)
}
