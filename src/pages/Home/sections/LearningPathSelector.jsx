import { useEffect, useRef } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { useLearning } from '@/context/LearningContext'
import { createRevealContext } from '@/lib/gsapMotion'

const LEVEL_KEYS = ['beginner', 'intermediate', 'explorer']

export default function LearningPathSelector() {
  const { language, content } = useLanguage()
  const { selectedLevel, setSelectedLevel } = useLearning()
  const sectionRef = useRef(null)

  useEffect(() => {
    const ctx = createRevealContext(sectionRef.current, '[data-level-card]', {
      y: 16,
      duration: 0.52,
      stagger: 0.08,
      scrollTrigger: true,
    })
    return () => ctx?.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="mulai-belajar"
      className="scroll-mt-16 bg-[linear-gradient(180deg,#0b0b0e_0%,#111116_100%)] py-12 text-chalk md:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-10 lg:px-16">
        <div className="mb-7 flex flex-col justify-between gap-4 border-b border-line pb-6 md:mb-10 md:flex-row md:items-end">
          <div className="space-y-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-champagne">
              03 · {language === 'en' ? 'Learning Path' : 'Jalur Belajar'}
            </p>
            <h2 className="font-display text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.03em] text-chalk sm:text-4xl">
              {content.ui.levelSelector.heading}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-graphite">
            {content.ui.levelSelector.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {LEVEL_KEYS.map((key, idx) => {
            const path = content.ui.levelSelector.options[key]
            const isSelected = selectedLevel === key
            const number = `0${idx + 1}`

            return (
              <button
                key={key}
                data-level-card
                type="button"
                onClick={() => setSelectedLevel(key)}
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
                      {number}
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
