import type { ReactNode } from 'react'
import { AudiuxBanner } from '../molecules/audiux-banner'

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <AudiuxBanner />
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 pb-16">
        {children}
        <p className="mt-6 text-center text-xs text-neutral-500">
          Semua proses berjalan langsung di browser tanpa mengirim file ke
          server.
        </p>
      </main>
    </div>
  )
}
