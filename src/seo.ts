export const SITE_URL = 'https://www.syifaarizal.my.id'

export const SITE_NAME = 'Syifa Fauziyah Arizal'

export const SITE_DESCRIPTION =
  'Syifa Arizal is a Front End Developer specializing in React, TypeScript, and modern web development. View her portfolio of 11 real-world projects built for impact.'

export const SITE_AUTHOR = 'Syifa Fauziyah Arizal'

export const PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE_NAME,
  alternateName: 'Syifa Arizal',
  url: SITE_URL,
  image: `${SITE_URL}/assets/gambar-syifa-nobg.webp`,
  description: SITE_DESCRIPTION,
  jobTitle: 'Front End Developer',
  knowsAbout: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Vite', 'Node.js'],
  areaServed: 'Worldwide',
  sameAs: [
    'https://github.com/syfaarizal',
    'https://linkedin.com/in/syifaarizal',
    'https://instagram.com/syfaarizal',
    'https://www.upwork.com/freelancers/syfaarizal',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    email: 'syifairgi@gmail.com',
    contactType: 'Hiring',
    availableLanguage: ['English', 'Indonesian'],
  },
}

export const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: `${SITE_NAME} Portfolio`,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  author: {
    '@type': 'Person',
    name: SITE_NAME,
    url: SITE_URL,
  },
}
