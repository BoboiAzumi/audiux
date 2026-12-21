import type { ReactNode } from 'react'
import { AudiuxBanner } from '../molecules/audiux-banner'

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <AudiuxBanner />
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 pb-10">
        {children}
        <p className="mt-6 text-center text-xs text-neutral-500">
          Semua proses berjalan langsung di browser tanpa mengirim file ke
          server.
        </p>
      </main>
      <footer className="mx-auto w-full max-w-2xl px-6 pb-8 text-center">
        <a
          href="https://github.com/BoboiAzumi/audiux"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-500 underline-offset-4 hover:text-neutral-900 hover:underline"
        >
          GitHub
        </a>
      </footer>
    </div>
  )
}
