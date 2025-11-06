import type { Metadata } from 'next'
import Script from 'next/script'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  ),

  title: {
    default: 'Hoque World - Tech Accessories Store',
    template: '%s | Hoque World'
  },

  description:
    'Discover premium electronics, smart gadgets, and tech accessories at Hoque World. Enjoy top-quality products, unbeatable prices, and fast nationwide delivery across Bangladesh',

  keywords: [
    'electronics Bangladesh',
    'tech gadgets',
    'mobile accessories',
    'Hoque World',
    'buy electronics online',
    'tech store Dhaka'
  ],

  authors: [{ name: 'Ashik Rana', url: 'https://example.com' }],

  creator: 'Hoque World',
  publisher: 'Hoque World',

  icons: {
    icon: [
      { url: '/image/favicon_io/favicon.ico' },
      {
        url: '/image/favicon_io/favicon-16x16.png',
        sizes: '16x16',
        type: 'image/png'
      },
      {
        url: '/image/favicon_io/favicon-32x32.png',
        sizes: '32x32',
        type: 'image/png'
      }
    ],
    apple: [
      {
        url: '/image/favicon_io/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png'
      }
    ],
    shortcut: '/image/favicon_io/favicon.ico'
  },

  manifest: '/site.webmanifest',

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Hoque World',
    title: 'Hoque World - Electronics & Tech Accessories Store',
    description: 'Shop the latest electronics, gadgets, and tech accessories.',
    images: [
      {
        url: '/hoque_og_image.png',
        width: 1200,
        height: 630,
        alt: 'Hoque World'
      }
    ]
  },

  twitter: {
    card: 'summary_large_image',
    title: 'Hoque World',
    description: 'Shop the latest electronics and tech accessories',
    images: ['/hoque_og_image.png']
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  },

  verification: {
    google: 'your-google-verification-code'
  }
}

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Hoque World',
    url: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
    logo: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/image/favicon_io/favicon-32x32.png`,
    description:
      'Shop the latest electronics, gadgets, and tech accessories at Hoque World.',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'BD',
      addressLocality: 'Dhaka'
    }
  }

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Hoque World',
    url: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  }

  return (
    <html lang="en">
      <head>
        {/* Explicit favicon links for better browser support */}
        <link rel="icon" href="/image/favicon_io/favicon.ico" sizes="any" />
        <link
          rel="icon"
          href="/image/favicon_io/favicon-16x16.png"
          type="image/png"
          sizes="16x16"
        />
        <link
          rel="icon"
          href="/image/favicon_io/favicon-32x32.png"
          type="image/png"
          sizes="32x32"
        />
        <link
          rel="apple-touch-icon"
          href="/image/favicon_io/apple-touch-icon.png"
        />

        {/* Organization Schema */}
        <Script
          id="organization-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema)
          }}
        />

        {/* Website Schema */}
        <Script
          id="website-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema)
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
