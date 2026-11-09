import type { ReactNode } from 'react'
import type { Project } from '../../data/projects'

export const ExternalIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
    <path d="M7 17L17 7" />
    <path d="M10 7h7v7" />
  </svg>
)

export function Section({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section>
      <div className="flex items-center gap-3">
        <span className="h-[3px] w-6 rounded-full bg-burgundy/70" aria-hidden="true" />
        <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-burgundy">
          {title}
        </p>
      </div>
      <div className="mt-3 font-sans text-[0.98rem] leading-7 text-gray-600">{children}</div>
    </section>
  )
}

export default function ProjectDetailContent({ project }: { project: Project }) {
  return (
    <div>
      <div className="grid gap-x-10 gap-y-7 lg:grid-cols-2">
        <div className="space-y-7">
          <Section title="Overview">{project.detail.overview}</Section>
          <Section title="Challenge">{project.detail.challenge}</Section>
          <Section title="Solution">{project.detail.solution}</Section>
          <Section title="Design Process">{project.detail.designProcess}</Section>
        </div>

        <div className="space-y-7">
          <section className="rounded-[22px] border border-[#EFE7E4] bg-[#fffaf9] p-5">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-gray-500">
              Tech Stack
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.detail.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[#E8DDD9] bg-white px-3 py-1 font-sans text-xs font-semibold text-gray-600"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="h-[3px] w-6 rounded-full bg-burgundy/70" aria-hidden="true" />
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-burgundy">
                Key Features
              </p>
            </div>
            <ul className="mt-3 space-y-2.5 font-sans text-[0.98rem] leading-7 text-gray-600">
              {project.detail.keyFeatures.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-burgundy" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[22px] border border-[#EFE7E4] bg-[#4a0810] p-5 text-white">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-white/65">
              Problem → Process → Outcome
            </p>
            <div className="mt-4 space-y-4 font-sans text-[0.95rem] leading-7 text-white/85">
              <div>
                <p className="font-semibold text-white">Problem</p>
                <p>{project.detail.problem}</p>
              </div>
              <div>
                <p className="font-semibold text-white">Process</p>
                <p>{project.detail.process}</p>
              </div>
              <div>
                <p className="font-semibold text-white">Outcome</p>
                <p>{project.detail.outcome}</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className="mt-8 rounded-[22px] border border-[#EFE7E4] bg-[#fffaf9] p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="h-[3px] w-6 rounded-full bg-burgundy/70" aria-hidden="true" />
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-burgundy">
            Lessons Learned
          </p>
        </div>
        <p className="mt-4 max-w-[100ch] font-serif text-[1.05rem] font-semibold leading-8 text-gray-700 sm:text-[1.12rem]">
          {project.detail.lessonsLearned}
        </p>
      </section>
    </div>
  )
}
