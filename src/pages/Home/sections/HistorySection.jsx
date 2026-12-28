import { useLanguage } from "@/context/LanguageContext";
import HistoryContext from "./HistoryContext";
import HistoryTimeline from "./HistoryTimeline";

export default function HistorySection() {
  const { language, content } = useLanguage();
  const { history } = content;

  return (
    <section
      id="sejarah"
      aria-labelledby="sejarah-heading"
      className="nv-flow-history text-chalk scroll-mt-[var(--nv-nav-h)]"
    >
      <div className="max-w-7xl mx-auto nv-safe-x pt-12 md:pt-16 lg:pt-24 [@media(orientation:landscape)_and_(max-height:520px)]:pt-8 pb-8 md:pb-10 space-y-8 md:space-y-12">
        <div className="pb-8 border-b border-line">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-champagne font-medium">
              {history.eyebrow}
            </p>
            <h2
              id="sejarah-heading"
              className="font-display font-semibold text-[1.75rem] sm:text-4xl lg:text-[46px] text-chalk tracking-[-0.018em] leading-[1.08] sm:leading-[1.04]"
            >
              {history.heading}
            </h2>
            <p className="text-[15px] text-graphite leading-[1.68]">
              {history.subheading}
            </p>
          </div>
        </div>

        <HistoryContext history={history} language={language} />
      </div>

      <HistoryTimeline history={history} language={language} />
    </section>
  );
}
