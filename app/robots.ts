import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/app/*', '/api/*'],
    },
    sitemap: 'https://redac-mb92vx0qd-alexandre-terrasses-projects.vercel.app/sitemap.xml',
  }
}
