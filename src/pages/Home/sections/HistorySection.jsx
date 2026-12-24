import HistoryContext from './HistoryContext'
import HistoryTimeline from './HistoryTimeline'
import { history } from './historyData'

export default function HistorySection() {
  return (
    <section className="flow-history scroll-mt-16 text-chalk" id="sejarah">
      <div className="mx-auto max-w-7xl space-y-8 px-5 pt-12 pb-8 sm:px-10 md:space-y-12 md:pt-16 md:pb-10 lg:px-16 lg:pt-24">
        <header className="grid items-end gap-6 border-b border-line pb-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="font-mono text-xs font-medium tracking-wider text-champagne uppercase">{history.eyebrow}</p>
            <h2 className="text-3xl leading-tight font-semibold tracking-tight text-chalk sm:text-4xl lg:text-5xl">{history.heading}</h2>
          </div>
          <p className="text-sm leading-7 text-graphite sm:text-base lg:col-span-5">{history.subheading}</p>
        </header>

        <HistoryContext />
      </div>

      <HistoryTimeline />
    </section>
  )
}
