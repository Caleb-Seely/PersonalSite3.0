import { MetadataRoute } from 'next'

export const dynamic = 'force-static'

// v3 archive: pages carry a noindex tag, so crawlers stay allowed in order to see it.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
  }
}
