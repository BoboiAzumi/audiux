export function AudiuxBanner() {
  return (
    <header className="w-full pt-20 pb-10">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <div className="flex items-center justify-center gap-3">
          <img
            src="/icons.svg"
            alt="Logo Audiux"
            width={44}
            height={44}
            className="h-10 w-10 sm:h-12 sm:w-12"
          />
          <h1 className="text-5xl font-bold tracking-tight text-neutral-900 sm:text-6xl">
            Audiux
          </h1>
        </div>
        <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-neutral-600 sm:text-lg">
          Pisahkan vokal dan instrumen musik dari file audio secara langsung di
          browser Anda, cepat (*tergantung spek komputer :D) dan tetap menjaga privasi.
        </p>
      </div>
    </header>
  )
}
