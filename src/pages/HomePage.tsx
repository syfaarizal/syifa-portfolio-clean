import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import About from '../components/About'
import Skills from '../components/Skills'
import Projects from '../components/Projects'
import Blog from '../components/Blog'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import ScrollReveal from '../components/ScrollReveal'
import { useLoadingDone } from '../lib/loading-context'

// Blog is dormant (no posts since 2025) — hidden from the landing page but kept reachable at /blog
const SHOW_BLOG_SECTION = false

export default function HomePage() {
  const introReady = useLoadingDone()

  return (
    <div className="page-shell home-shell min-h-screen bg-white font-sans">
      <Navbar />

      <main>
        <ScrollReveal direction="down" delay={0}>
          <Hero introReady={introReady} />
        </ScrollReveal>
        <ScrollReveal direction="up" delay={120}>
          <About />
        </ScrollReveal>
        <ScrollReveal direction="down" delay={200}>
          <Skills />
        </ScrollReveal>

        <section className="border-t border-[#EAEAEA] bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal direction="up" delay={260}>
              <Projects />
            </ScrollReveal>
          </div>
        </section>

        {SHOW_BLOG_SECTION && (
          <section className="bg-white pb-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <ScrollReveal direction="down" className="mt-4" delay={320}>
                <Blog />
              </ScrollReveal>
            </div>
          </section>
        )}

        <ScrollReveal direction="up" delay={380}>
          <Contact />
        </ScrollReveal>
      </main>

      <Footer />
    </div>
  )
}
