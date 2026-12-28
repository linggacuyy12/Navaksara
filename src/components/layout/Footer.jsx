import { ArrowUp, Lock } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";
import { useTheme } from "@/context/ThemeContext";
import { assetUrl } from "@/lib/assets";
import { scrollToSectionById } from "@/lib/utils";

export function Footer() {
  const { language, content } = useLanguage();
  const { isExamActive } = useLearning();
  const { theme } = useTheme();
  const location = useLocation();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleHomeClick = (event) => {
    if (location.pathname === "/") {
      event.preventDefault();
      scrollToTop();
    }
  };

  const handleSectionClick = (sectionId) => (event) => {
    if (location.pathname === "/") {
      event.preventDefault();
      scrollToSectionById(sectionId);
    }
  };

  const exploreLinks = [
    {
      key: "home",
      to: "/",
      label: content.ui.nav.home,
      onClick: handleHomeClick,
    },
    {
      key: "sejarah",
      to: "/",
      scrollTo: "sejarah",
      label: language === "en" ? "Balinese History" : "Sejarah Aksara Bali",
      onClick: handleSectionClick("sejarah"),
    },
    {
      key: "kartu-aksara",
      to: "/",
      scrollTo: "kartu-aksara",
      label: language === "en" ? "Name Card" : "Kartu Aksara Bali",
      onClick: handleSectionClick("kartu-aksara"),
    },
    {
      key: "peta-lontar",
      to: "/",
      scrollTo: "peta-lontar",
      label: content.ui.nav.lontarMap,
      onClick: handleSectionClick("peta-lontar"),
    },
  ];

  const lessonLinks = [
    {
      key: "wianjana",
      to: "/bab/wianjana",
      label:
        language === "en"
          ? "Blade 01 · Wianjana"
          : "Bilah 01 · Wianjana",
    },
    {
      key: "suara",
      to: "/bab/pengangge-suara",
      label:
        language === "en"
          ? "Blade 02 · Pengangge Suara"
          : "Bilah 02 · Pengangge Suara",
    },
    {
      key: "tengenan",
      to: "/bab/pengangge-tengenan",
      label:
        language === "en"
          ? "Blade 03 · Pengangge Tengenan"
          : "Bilah 03 · Pengangge Tengenan",
    },
    {
      key: "lab",
      to: "/lab",
      label: content.ui.labUi.pageTitle,
    },
    {
      key: "ujian",
      to: "/ujian",
      label:
        language === "en" ? "Lontar Exam" : "Ujian Lontar",
    },
  ];

  const renderFooterItem = (item) => {
    if (isExamActive) {
      return (
        <li key={item.key}>
          <span
            aria-disabled="true"
            title={content.ui.nav.lockedDuringExam}
            className="min-h-10 inline-flex items-center gap-1.5 text-[13.5px] text-graphite cursor-not-allowed select-none"
          >
            <Lock
              className="w-3 h-3 text-champagne shrink-0"
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </span>
        </li>
      );
    }

    return (
      <li key={item.key}>
        <Link
          to={item.to}
          replace={Boolean(item.scrollTo) && location.pathname === "/"}
          state={item.scrollTo ? { scrollTo: item.scrollTo } : undefined}
          onClick={item.onClick}
          className="min-h-11 sm:min-h-10 inline-flex items-center text-[13.5px] text-graphite hover:text-chalk transition-colors focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2 rounded-[4px]"
        >
          {item.label}
        </Link>
      </li>
    );
  };

  return (
    <footer className="nv-flow-footer border-t border-line text-chalk">
      <div className="max-w-7xl mx-auto nv-safe-x pt-14 pb-24 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span
              aria-hidden="true"
              className="nv-tridatu-bar block h-[2px] w-10 mb-5"
            />
            <div className="flex items-center gap-3">
              <img
                src={assetUrl(
                  theme === "dark"
                    ? "/images/logo-mark.webp"
                    : "/images/logo-mark-light.webp",
                )}
                alt=""
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
                className="w-8 h-8 object-contain shrink-0"
              />
              <span className="font-display font-bold text-[1.45rem] tracking-[-0.03em] text-chalk leading-none">
                {content.ui.brand.name}
              </span>
              <span
                className="h-4 w-px bg-line shrink-0"
                aria-hidden="true"
              />
              <span
                className="font-balinese text-lg text-champagne leading-none"
                lang="ban"
              >
                ᬦᬯᬓ᭄ᬱᬭ
              </span>
            </div>

            <p className="text-[13.5px] text-chalk/85 leading-relaxed max-w-md">
              {content.ui.footer.credit}
            </p>
            <p className="text-xs text-graphite leading-relaxed max-w-md">
              {content.ui.footer.storageNote}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {isExamActive && (
              <div
                role="status"
                className="inline-flex items-start gap-2 rounded-[8px] border border-champagne/40 bg-obsidian-well px-3.5 py-2.5 text-xs leading-relaxed text-chalk"
              >
                <Lock
                  className="w-3.5 h-3.5 text-champagne shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{content.ui.examUi.navigationLockedNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
              <nav aria-label={language === "en" ? "Explore" : "Jelajah"}>
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-champagne mb-3">
                  {language === "en" ? "Explore" : "Jelajah"}
                </h2>
                <ul className="space-y-0.5">
                  {exploreLinks.map(renderFooterItem)}
                </ul>
              </nav>

              <nav
                aria-label={
                  language === "en" ? "Lessons & Practice" : "Materi & Praktik"
                }
              >
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-champagne mb-3">
                  {language === "en"
                    ? "Lessons & Practice"
                    : "Materi & Praktik"}
                </h2>
                <ul className="space-y-0.5">
                  {lessonLinks.map(renderFooterItem)}
                </ul>
              </nav>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-xs text-graphite">
            <span>
              © 2026 {content.ui.brand.name} ·{" "}
              {content.ui.brand.competitionContext}
            </span>
            <span className="hidden sm:inline text-line" aria-hidden="true">
              |
            </span>
            <span className="font-mono text-[11px]">
              Unicode Balinese · U+1B00–U+1B7F
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-11 items-center justify-center sm:justify-start gap-2 px-4 border border-line rounded-[8px] bg-obsidian-surface text-xs font-medium text-chalk hover:border-champagne hover:text-champagne transition-colors cursor-pointer self-start sm:self-auto focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{language === "id" ? "Kembali ke atas" : "Back to top"}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
