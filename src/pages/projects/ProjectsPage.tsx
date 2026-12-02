import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Footer from '../../components/Footer'
import { projects, type Project } from '../../data/projects'
import { TransitionLink } from '../../lib/transition-link'
import ProjectDetailContent from './ProjectDetailContent'

const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
)

const ExternalIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17L17 7" />
    <path d="M10 7h7v7" />
  </svg>
)

const DetailExternalIcon = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
)

function ProjectButton({
  href,
  children,
  variant = 'ghost',
  external = false,
}: {
  href: string
  children: ReactNode
  variant?: 'primary' | 'ghost'
  external?: boolean
}) {
  const base =
    'inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2 font-sans text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 sm:w-auto'

  const classes =
    variant === 'primary'
      ? 'bg-burgundy text-white hover:bg-burgundy-900'
      : 'border border-[#E8DDD9] bg-white text-gray-800 hover:border-burgundy hover:text-burgundy'

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={`${base} ${classes}`}>
        {children}
        <ExternalIcon />
      </a>
    )
  }

  return (
    <a href={href} className={`${base} ${classes}`}>
      {children}
      <ArrowIcon />
    </a>
  )
}

function ProjectCard({ project, onDetail }: { project: Project; onDetail: (project: Project) => void }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[30px] border border-[#E8DDD9] bg-white/95 shadow-[0_18px_48px_rgba(122,15,22,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_60px_rgba(122,15,22,0.1)]">
      <div className="overflow-hidden border-b border-[#EFE4E0] bg-[#f8f3f1]">
        <img
          src={project.img}
          alt={project.title}
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          width={640}
          height={480}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-burgundy">
              {project.category}
            </p>
            <h3 className="mt-2 font-serif text-[1.4rem] font-semibold leading-tight text-gray-950 sm:text-[1.7rem]">
              {project.title}
            </h3>
          </div>
          <span className="shrink-0 rounded-full border border-[#E8DDD9] bg-[#fcf7f6] px-3 py-1 font-sans text-xs font-semibold text-gray-600">
            {project.year}
          </span>
        </div>

        <p className="mt-4 max-w-md font-sans text-[0.98rem] leading-7 text-gray-600">
          {project.desc}
        </p>

        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#E8DDD9] bg-white px-3 py-1 font-sans text-xs font-semibold text-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <ProjectButton href={project.demoUrl} variant="primary" external>
            Demo
          </ProjectButton>
          {project.sourceUrl ? (
            <ProjectButton href={project.sourceUrl} external>
              Source
            </ProjectButton>
          ) : null}
          <button type="button" onClick={() => onDetail(project)} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E8DDD9] bg-white px-4 py-2 font-sans text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-burgundy hover:text-burgundy sm:w-auto">Detail <ArrowIcon /></button>
        </div>
      </div>
    </article>
  )
}

export default function ProjectsPage({ initialSlug }: { initialSlug?: string } = {}) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(() => projects.find((item) => item.slug === initialSlug) ?? null)
  const [portalReady, setPortalReady] = useState(false)
  useEffect(() => { setPortalReady(true) }, [])
  useEffect(() => { setSelectedProject(projects.find((item) => item.slug === initialSlug) ?? null) }, [initialSlug])
  useEffect(() => {
    if (!selectedProject) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelectedProject(null) }
    window.addEventListener('keydown', onKeyDown)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown) }
  }, [selectedProject])
  return (
    <div className="page-shell page-enter min-h-screen bg-[linear-gradient(180deg,#fffdfc_0%,#fff7f6_100%)] text-gray-900">
      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-0 top-24 h-72 w-72 rounded-full bg-burgundy/10 blur-3xl" />
          <div className="absolute right-0 top-48 h-80 w-80 rounded-full bg-[#e6c7cd]/40 blur-3xl" />
        </div>

        <section id="home" className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pt-10">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <TransitionLink
              href="/#projects"
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#E6DAD7] bg-white/90 px-4 py-2 font-sans text-sm font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-burgundy hover:text-burgundy"
            >
              <ArrowIcon />
              Back To Home
            </TransitionLink>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-end">
            <div className="relative z-10 max-w-3xl">
              <p className="section-label sm:text-[1.05rem]">Projects Showcase</p>
              <h1 className="mt-4 font-serif text-[clamp(2.6rem,11vw,5.2rem)] leading-[0.92] font-semibold tracking-tight text-gray-950">
                Selected work, simplified and easier to scan.
              </h1>
              <p className="mt-5 max-w-2xl font-sans text-[0.98rem] leading-7 text-gray-600 sm:text-[1.1rem]">
                A focused collection of projects with direct access to demo, source, and a full
                case study for each build.
              </p>
            </div>
          </div>
        </section>

        <section id="projects" className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} onDetail={setSelectedProject} />
            ))}
          </div>
        </section>
      </main>

      {selectedProject && portalReady ? createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 px-3 py-3 backdrop-blur-sm sm:px-6 sm:py-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProject(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E8DDD9] bg-white shadow-[0_30px_100px_rgba(0,0,0,0.35)] sm:max-h-[calc(100dvh-3rem)] sm:rounded-[28px]">
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[#EFE7E4] px-5 py-4 sm:px-8 sm:py-6">
              <div className="min-w-0"><p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-burgundy">{selectedProject.category} · {selectedProject.year}</p><h2 id="project-dialog-title" className="mt-1 font-serif text-[clamp(1.5rem,5vw,2.5rem)] font-semibold leading-tight text-gray-950">{selectedProject.title}</h2><p className="mt-2 max-w-[70ch] font-sans text-sm leading-6 text-gray-600 sm:text-base sm:leading-7">{selectedProject.desc}</p>
                <div className="mt-4 flex flex-wrap gap-2"><a href={selectedProject.demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-burgundy px-4 py-2 font-sans text-sm font-semibold text-white hover:bg-burgundy-900">Open Demo <DetailExternalIcon /></a>{selectedProject.sourceUrl && <a href={selectedProject.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[#E8DDD9] px-4 py-2 font-sans text-sm font-semibold text-gray-800 hover:border-burgundy hover:text-burgundy">Open Source <DetailExternalIcon /></a>}</div>
              </div>
              <button type="button" onClick={() => setSelectedProject(null)} aria-label="Close project details" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8DDD9] text-xl text-gray-600 hover:border-burgundy hover:text-burgundy">×</button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-7"><ProjectDetailContent project={selectedProject} /></div>
          </section>
        </div>, document.body
      ) : null}

      <Footer />
    </div>
  )
}
