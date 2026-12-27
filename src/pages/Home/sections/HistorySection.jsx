import { useLanguage } from '@/context/LanguageContext'
import HistoryContext from './HistoryContext'
import HistoryTimeline from './HistoryTimeline'

export default function HistorySection() {
  const { content } = useLanguage()
  const history = content.history

  return (
    <section className="nv-flow-history nv-cv-auto scroll-mt-[var(--nv-nav-h)] text-chalk" id="sejarah">
      <div className="nv-safe-x mx-auto max-w-7xl space-y-8 pt-12 pb-8 md:space-y-12 md:pt-16 md:pb-10 lg:pt-24">
        <header className="grid items-end gap-6 border-b border-line pb-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-champagne uppercase">{history.eyebrow}</p>
            <h2 className="font-display text-[1.75rem] leading-[1.08] font-semibold tracking-[-0.032em] text-chalk sm:text-5xl">{history.heading}</h2>
          </div>
          <p className="text-sm leading-relaxed text-graphite lg:col-span-5">{history.subheading}</p>
        </header>

        <HistoryContext history={history} language={content.language} />
      </div>

      <HistoryTimeline history={history} language={content.language} />
    </section>
  )
}
