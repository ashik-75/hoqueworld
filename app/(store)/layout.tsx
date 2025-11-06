import Footer from '@/components/footer'
import Header from '@/components/header'
import ThemeProvider from '@/providers/theme'
import { SanityLive } from '@/sanity/lib/live'
import { Toaster } from 'anni'
import NextTopLoader from 'nextjs-toploader'

export default async function MainLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <NextTopLoader color="#ff9142" height={2} />
      <ThemeProvider>
        <Toaster />
        <Header />
        <main className="min-h-[700px]">{children}</main>
        <Footer />
        <SanityLive />
      </ThemeProvider>
    </>
  )
}
