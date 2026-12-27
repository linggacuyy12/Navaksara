export default function HistoryContext({ history, language }) {
  return (
    <div className="grid grid-cols-1 divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-obsidian-surface md:grid-cols-3 md:divide-x md:divide-y-0">
      <article className="space-y-3 p-5 sm:p-7">
        <span className="font-mono text-xs font-medium tracking-wider text-champagne uppercase">
          {language === "en" ? "A · Secular" : "A · Profan"}
        </span>
        <h3 className="font-display text-lg leading-snug font-semibold text-chalk sm:text-xl">
          {history.dualRoles.secularTitle}
        </h3>
        <p className="text-sm leading-relaxed text-graphite">
          {history.dualRoles.secularDescription}
        </p>
      </article>

      <article className="space-y-3 p-5 sm:p-7">
        <span className="font-mono text-xs font-medium tracking-wider text-sage-light uppercase">
          {language === "en" ? "B · Sacred" : "B · Sakral"}
        </span>
        <h3 className="font-display text-lg leading-snug font-semibold text-chalk sm:text-xl">
          {history.dualRoles.sacredTitle}
        </h3>
        <p className="text-sm leading-relaxed text-graphite">
          {history.dualRoles.sacredDescription}
        </p>
      </article>

      <article className="space-y-3 bg-obsidian-elevated p-5 sm:p-7">
        <span className="block font-balinese text-2xl leading-none text-champagne">
          ᬳ ᬦ ᬘ
        </span>
        <h3 className="font-display text-lg leading-snug font-semibold text-chalk sm:text-xl">
          {history.inherentVowelTitle}
        </h3>
        <p className="text-sm leading-relaxed text-graphite">
          {history.inherentVowelNote}
        </p>
      </article>
    </div>
  );
}
