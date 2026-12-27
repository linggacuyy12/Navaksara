import { useState } from 'react'

const learningPaths = [
  {
    id: 'beginner',
    number: '01',
    title: 'Pemula',
    badge: 'Mulai dari Fondasi',
    description: "Belum pernah membaca Aksara Bali dan ingin memahami cara kerja 18 huruf dasar serta bunyi bawaan 'a' dari nol.",
    recommendation: 'Disarankan mulai dari Bilah 01 & 02',
  },
  {
    id: 'intermediate',
    number: '02',
    title: 'Menengah',
    badge: 'Fokus Vokal & Mati',
    description: 'Sudah mengenal Ha–Na–Ca–Ra–Ka dan ingin langsung mendalami pengubah vokal serta konsonan mati.',
    recommendation: 'Disarankan fokus ke Bilah 02 & 03',
  },
  {
    id: 'explorer',
    number: '03',
    title: 'Latihan Langsung',
    badge: 'Akses Bebas / Juri',
    description: 'Ingin mencoba Lab Aksara secara cepat atau langsung menguji kemampuan membaca pada Ujian Lontar.',
    recommendation: 'Disarankan langsung ke Bilah 04 (Ujian Lontar)',
  },
]

export default function LearningPathSelector() {
  const [selectedLevel, setSelectedLevel] = useState('beginner')

  return (
    <section
      id="mulai-belajar"
      className="scroll-mt-16 bg-[linear-gradient(180deg,#0b0b0e_0%,#111116_100%)] py-12 text-chalk md:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-10 lg:px-16">
        <div className="mb-7 flex flex-col justify-between gap-4 md:mb-10 md:flex-row md:items-end">
          <div className="space-y-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-champagne">
              03 · Jalur Belajar
            </p>
            <h2 className="font-display text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.03em] text-chalk sm:text-4xl">
              Pilih Titik Awal Belajarmu
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-graphite">
            Semua 4 bilah tetap terbuka bebas kapan saja. Pilih profil untuk menyorot rekomendasi awal yang paling pas.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {learningPaths.map((path) => {
            const isSelected = selectedLevel === path.id

            return (
              <button
                key={path.id}
                type="button"
                onClick={() => setSelectedLevel(path.id)}
                aria-pressed={isSelected}
                className={`relative flex flex-col justify-between gap-5 overflow-hidden rounded-[10px] border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2 lg:p-7 ${
                  isSelected
                    ? 'border-champagne/75 bg-obsidian-elevated text-chalk ring-1 ring-champagne/25'
                    : 'border-line bg-obsidian-surface text-chalk hover:bg-obsidian-elevated'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-[11px] tracking-[0.14em] ${isSelected ? 'font-semibold text-champagne' : 'text-graphite'}`}>
                      {path.number}
                    </span>
                    <span className={`rounded-[4px] border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] ${isSelected ? 'border-champagne/45 bg-champagne/10 text-champagne' : 'border-line text-graphite'}`}>
                      {path.badge}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold leading-tight text-chalk sm:text-2xl">
                    {path.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-graphite">{path.description}</p>
                </div>
                <p className={`border-t border-line pt-3.5 font-mono text-[11px] ${isSelected ? 'text-champagne' : 'text-champagne/85'}`}>
                  {path.recommendation}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
