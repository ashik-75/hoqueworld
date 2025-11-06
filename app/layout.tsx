import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  ),

  title: {
    default: 'Hoque World - Electronics & Tech Accessories Store',
    template: '%s | Hoque World'
  },

  description:
    'Shop the latest electronics, gadgets, and tech accessories at Hoque World. Quality products with fast delivery across Bangladesh.',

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
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }
    ]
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
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
