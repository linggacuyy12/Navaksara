import { assetUrl } from "@/lib/assets";
import { cn } from "@/lib/utils";

export default function HistoryCard({
  era,
  history,
  totalEras,
  variant = "mobile",
  eager = false,
  isActive = false,
}) {
  return (
    <article
      data-era-card
      data-active={isActive ? "true" : undefined}
      className={cn(
        "shrink-0 border bg-obsidian-surface rounded-[14px] overflow-hidden grid transition-colors duration-300",
        isActive ? "border-champagne/40" : "border-line",
        variant === "desktop"
          ? "w-[660px] xl:w-[740px] grid-cols-12"
          : "snap-start w-[85vw] max-w-[360px] sm:max-w-none sm:w-[min(88vw,660px)] grid-cols-1 sm:grid-cols-12",
      )}
    >
      <div
        className={cn(
          "relative bg-obsidian border-line overflow-hidden",
          variant === "desktop"
            ? "col-span-5 border-r"
            : "border-b sm:border-b-0 sm:border-r aspect-[16/10] sm:aspect-auto sm:col-span-5 sm:min-h-[210px]",
        )}
      >
        <img
          src={assetUrl(era.image)}
          alt={era.imageAlt}
          width={640}
          height={480}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onDragStart={(event) => event.preventDefault()}
          className="editorial-photo w-full h-full object-cover"
        />
      </div>

      <div
        className={cn(
          "flex flex-col justify-between gap-4",
          variant === "desktop"
            ? "col-span-7 p-6 xl:p-7"
            : "p-4 sm:p-5 sm:col-span-7",
        )}
      >
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-champagne font-medium">
              {history.eraCountLabel} {era.index} · {era.period}
            </span>
            <span className="font-mono text-[11px] text-graphite">
              {era.index} / 0{totalEras}
            </span>
          </div>

          <h3 className="font-display font-semibold text-xl sm:text-2xl xl:text-[26px] text-chalk leading-[1.16]">
            {era.title}
          </h3>

          <p className="text-sm text-chalk/88 leading-[1.68]">{era.summary}</p>
        </div>

        <div className="pt-4 border-t border-line space-y-2">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
              {history.artifactLabel}
            </span>
            <p className="text-xs sm:text-sm font-semibold text-champagne mt-0.5">
              {era.keyArtifact}
            </p>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
              {history.significanceLabel}
            </span>
            <p className="text-xs text-graphite mt-0.5 leading-relaxed">
              {era.significance}
            </p>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-graphite/80 pt-0.5">
            {era.credit}
          </p>
        </div>
      </div>
    </article>
  );
}
