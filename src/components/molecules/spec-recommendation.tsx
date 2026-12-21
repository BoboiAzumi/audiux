const SPECS = [
  'AMD Ryzen 5 / Intel Core i5 gen 14',
  'RAM 16GB',
  'GTX 1660',
]

export function SpecRecommendation() {
  return (
    <details className="group mb-4 rounded-lg border border-neutral-200 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-neutral-900">
        Rekomendasi spesifikasi komputer
        <span className="text-neutral-500 transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="space-y-3 border-t border-neutral-200 px-4 py-3">
        <ol className="list-inside list-decimal space-y-1 text-sm text-neutral-700">
          {SPECS.map((spec) => (
            <li key={spec}>{spec}</li>
          ))}
        </ol>
        <p className="text-xs text-neutral-500">
          *Di bawah spesifikasi ini mungkin akan berjalan lambat, atau
          mengalami hang/crash
        </p>
      </div>
    </details>
  )
}
