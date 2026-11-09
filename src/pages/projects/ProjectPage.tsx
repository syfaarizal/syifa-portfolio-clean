import { useEffect } from 'react'
import Footer from '../../components/Footer'
import ProjectDetailContent, { ExternalIcon } from './ProjectDetailContent'
import { projects } from '../../data/projects'

const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
)

export default function ProjectPage({ slug }: { slug: string }) {
  const project = projects.find((item) => item.slug === slug)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  if (!project) {
    return (
      <div className="page-shell page-enter flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center">
        <p className="section-label">404</p>
        <h1 className="font-serif text-[clamp(2.2rem,8vw,3.5rem)] font-semibold text-gray-950">
          Project not found
        </h1>
        <a
          href="/projects"
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 font-sans text-sm font-semibold text-white transition-colors hover:bg-burgundy-900"
        >
          Back to Projects
        </a>
      </div>
    )
  }

  return (
    <div className="page-shell page-enter min-h-screen bg-[linear-gradient(180deg,#fffdfc_0%,#fff7f6_100%)] text-gray-900">
      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-0 top-24 h-72 w-72 rounded-full bg-burgundy/10 blur-3xl" />
          <div className="absolute right-0 top-48 h-80 w-80 rounded-full bg-[#e6c7cd]/40 blur-3xl" />
        </div>

        <section className="relative mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          <a
            href="/projects"
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#E6DAD7] bg-white/90 px-4 py-2 font-sans text-sm font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-burgundy hover:text-burgundy"
          >
            <ArrowIcon />
            Back to Projects
          </a>
        </section>

        <article className="relative mx-auto max-w-5xl px-4 pb-14 sm:px-6 lg:px-8">
          <header className="overflow-hidden rounded-[32px] border border-[#E8DDD9] bg-white shadow-[0_20px_60px_rgba(122,15,22,0.06)]">
            <div className="aspect-[4/3] overflow-hidden bg-gray-100">
              <img
                src={project.img}
                alt={`${project.title} preview`}
                className="h-full w-full object-cover"
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="border-t border-[#EFE7E4] p-6 sm:p-8">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-burgundy">
                {project.category}
              </p>
              <h1 className="mt-2 max-w-[100ch] font-serif text-[clamp(1.9rem,6vw,3rem)] font-semibold leading-tight text-gray-950">
                {project.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
                  {project.year}
                </span>
                <span className="h-3 w-px bg-[#E3D8D4]" aria-hidden="true" />
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#E8DDD9] bg-white/80 px-3 py-1 font-sans text-xs font-semibold text-gray-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-5 max-w-[70ch] font-sans text-[1.02rem] leading-7 text-gray-600">
                {project.desc}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 font-sans text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-900"
                >
                  Open Demo
                  <ExternalIcon />
                </a>
                {project.sourceUrl ? (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#E8DDD9] bg-white px-5 py-2.5 font-sans text-sm font-semibold text-gray-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-burgundy hover:text-burgundy"
                  >
                    Open Source
                    <ExternalIcon />
                  </a>
                ) : null}
              </div>
            </div>
          </header>

          <div className="mt-8 rounded-[32px] border border-[#E8DDD9] bg-white p-6 shadow-[0_20px_60px_rgba(122,15,22,0.05)] sm:p-8">
            <ProjectDetailContent project={project} />
          </div>
        </article>
      </main>

      <Footer />
    </div>
  )
}
