import ProjectsPage from './ProjectsPage'

// Keep detail URLs useful for direct visits while presenting the case study
// in the same scrollable dialog used by the projects listing.
export default function ProjectPage({ slug }: { slug: string }) {
  return <ProjectsPage initialSlug={slug} />
}
