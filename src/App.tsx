import { useEffect, useLayoutEffect, useState } from 'react'
import LoadingScreen from './components/LoadingScreen'
import { scrollToHash, scrollToTopInstant } from './lib/navigation'
import { LoadingProvider } from './lib/loading-context'
import { matchRoute, normalizePath, pages } from './routes'

// Server render has no window — useEffect there to avoid the SSR warning.
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

function App({ initialPath }: { initialPath?: string }) {
  const [locationKey, setLocationKey] = useState(() =>
    initialPath ?? `${window.location.pathname}${window.location.hash}`,
  )
  const [loadingDone, setLoadingDone] = useState(false)
  const [loaderMounted, setLoaderMounted] = useState(true)
  const pathname = normalizePath(initialPath ?? window.location.pathname)
  const route = matchRoute(pathname)

  const handleLoadingComplete = () => {
    setLoadingDone(true)
  }

  const handleLoaderExited = () => {
    setLoaderMounted(false)
  }

  useEffect(() => {
    const handlePopState = () => {
      setLocationKey(`${window.location.pathname}${window.location.hash}`)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useIsomorphicLayoutEffect(() => {
    const { hash } = window.location

    if (hash) {
      window.requestAnimationFrame(() => {
        scrollToHash(hash)
      })
      return
    }

    scrollToTopInstant()
  }, [locationKey])

  const PageComponent = route ? pages[route.file] : undefined

  return (
    <>
      {loaderMounted && (
        <LoadingScreen onComplete={handleLoadingComplete} onExited={handleLoaderExited} />
      )}

      <div>
        <LoadingProvider value={loadingDone}>
          {PageComponent ? (
            <PageComponent {...(route?.props ?? {})} />
          ) : (
            <NotFound />
          )}
        </LoadingProvider>
      </div>
    </>
  )
}

function NotFound() {
  return (
    <div className="page-shell page-enter flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      <p className="section-label">404</p>
      <h1 className="font-serif text-[clamp(2.2rem,8vw,3.5rem)] font-semibold text-gray-950">
        Page not found
      </h1>
      <p className="max-w-md font-sans text-[1rem] leading-7 text-gray-600">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <a
        href="/"
        className="mt-2 inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 font-sans text-sm font-semibold text-white transition-colors hover:bg-burgundy-900"
      >
        Back to Home
      </a>
    </div>
  )
}

export default App
