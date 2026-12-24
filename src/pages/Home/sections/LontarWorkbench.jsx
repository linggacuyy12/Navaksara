import { useState } from 'react'

const examples = [
  { id: 'bali', label: 'Bali', glyph: 'ᬩᬮᬶ', note: 'Rangkai bunyi dasar: ba · li' },
  { id: 'sari', label: 'Sari', glyph: 'ᬲᬭᬶ', note: 'Kenali bunyi tanda vokal: sa · ri' },
  { id: 'kasur', label: 'Kasur', glyph: 'ᬓᬲᬸᬃ', note: 'Padukan vokal dan tengenan: ka · sur' },
]

export default function LontarWorkbench() {
  const [selectedId, setSelectedId] = useState('bali')
  const selectedExample = examples.find((example) => example.id === selectedId)

  return (
    <div className="relative min-h-80 overflow-hidden border border-white/15 bg-obsidian sm:min-h-[28rem]" id="lontar-workbench">
      <img className="absolute inset-0 size-full object-cover opacity-75" src="/images/hero-lontar.jpg" alt="Penulis menggoreskan aksara pada daun lontar" />
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian/20 via-obsidian/20 to-obsidian/95" />

      <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3 border-b border-white/20 pb-3 font-mono text-xs font-medium tracking-wider text-chalk uppercase sm:inset-x-6 sm:top-6">
        <span>Meja nyurat lontar</span>
        <span className="text-champagne">PILIH CONTOH</span>
      </div>

      <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 text-center sm:inset-x-6">
        <p className="font-mono text-xs tracking-wider text-chalk/70 uppercase">Pratinjau aksara Bali</p>
        <p className="mt-2 font-balinese text-5xl leading-tight text-champagne sm:text-7xl">{selectedExample.glyph}</p>
        <p className="mt-2 text-sm font-medium text-chalk">{selectedExample.label}</p>
        <p className="mt-1 text-xs text-chalk/75">{selectedExample.note}</p>
      </div>

      <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2 sm:inset-x-6 sm:bottom-6 sm:gap-3">
        {examples.map((example) => (
          <button
            className={`min-h-11 border px-2 text-xs transition-colors sm:min-h-12 ${selectedId === example.id ? 'border-champagne bg-champagne text-obsidian' : 'border-white/25 bg-obsidian/60 text-chalk hover:border-champagne/70'}`}
            key={example.id}
            onClick={() => setSelectedId(example.id)}
            type="button"
            aria-pressed={selectedId === example.id}
          >
            {example.label}
          </button>
        ))}
      </div>
    </div>
  )
}
