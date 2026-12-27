import { assetUrl } from "@/lib/assets";

export default function HistoryCard({ era, history, totalEras }) {
  return (
    <article
      data-era-card
      className="grid w-[85vw] max-w-[360px] shrink-0 snap-start grid-cols-1 overflow-hidden rounded-[14px] border border-line bg-obsidian-surface sm:w-[min(88vw,660px)] sm:max-w-none sm:grid-cols-12 lg:w-[660px] xl:w-[740px]"
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-obsidian sm:col-span-5 sm:aspect-auto sm:min-h-[210px] sm:border-b-0 sm:border-r">
        <img
          className="editorial-photo size-full object-cover"
          src={assetUrl(era.image)}
          alt={era.imageAlt}
          width="640"
          height="480"
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      </div>

      <div className="flex flex-col justify-between gap-4 p-4 sm:col-span-7 sm:p-5 lg:p-6 xl:p-7">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-champagne uppercase">
              {history.eraCountLabel} {era.index} · {era.period}
            </span>
            <span className="font-mono text-[11px] text-graphite">
              {era.index} / 0{totalEras}
            </span>
          </div>

          <h3 className="font-display text-xl leading-[1.16] font-semibold text-chalk sm:text-2xl xl:text-[26px]">
            {era.title}
          </h3>
          <p className="text-sm leading-[1.68] text-chalk/88">{era.summary}</p>
        </div>

        <div className="space-y-2 border-t border-line pt-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.14em] text-graphite uppercase">
              {history.artifactLabel}
            </span>
            <p className="mt-1 text-xs font-semibold text-champagne sm:text-sm">
              {era.keyArtifact}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.14em] text-graphite uppercase">
              {history.significanceLabel}
            </span>
            <p className="mt-1 text-xs leading-relaxed text-graphite">
              {era.significance}
            </p>
          </div>
          <p className="pt-0.5 font-mono text-[10px] tracking-[0.1em] text-graphite/80 uppercase">
            {era.credit}
          </p>
        </div>
      </div>
    </article>
  );
}
