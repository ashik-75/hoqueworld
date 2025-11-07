// app/robots.ts
import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || 'https://www.hoqueworld.com/'

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/checkout/',
          '/success/',
          '/_next/',
          '/studio/'
        ]
      }
    ],
    sitemap: `${baseUrl}/sitemap.xml`
  }
}
