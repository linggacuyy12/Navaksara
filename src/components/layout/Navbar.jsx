import { useEffect, useState } from "react";
import { Lock, Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";
import { useTheme } from "@/context/ThemeContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { assetUrl } from "@/lib/assets";
import { cn, scrollToSectionById } from "@/lib/utils";

export function Navbar() {
  const { language, content } = useLanguage();
  const { completedChapters, isExamActive } = useLearning();
  const { theme } = useTheme();
  const location = useLocation();
  const isDesktopNav = useMediaQuery("(min-width: 1024px)");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prevNavKey, setPrevNavKey] = useState(
    `${location.pathname}:${isDesktopNav}`,
  );
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(null);

  const navKey = `${location.pathname}:${isDesktopNav}`;
  if (navKey !== prevNavKey) {
    setPrevNavKey(navKey);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }

  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y >= 16);
      if (location.pathname !== "/" || y < 260) {
        setActiveSection(null);
      }
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname !== "/") return;

    const sectionIds = [
      "sejarah",
      "kartu-aksara",
      "mulai-belajar",
      "peta-lontar",
    ];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el) => el !== null);

    if (elements.length === 0) return;

    const ratios = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 260) {
          setActiveSection(null);
          return;
        }
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            ratios.set(entry.target.id, entry.intersectionRatio);
          } else {
            ratios.delete(entry.target.id);
          }
        });
        if (ratios.size === 0) return;
        const [topId] = [...ratios.entries()].sort((a, b) => b[1] - a[1])[0];
        setActiveSection(topId === "mulai-belajar" ? "peta-lontar" : topId);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.2, 0.5] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const isTransparent = !isScrolled && !mobileMenuOpen;

  const handleHomeClick = (event) => {
    setMobileMenuOpen(false);
    if (location.pathname === "/") {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSectionClick = (sectionId) => (event) => {
    setMobileMenuOpen(false);
    if (location.pathname === "/") {
      event.preventDefault();
      scrollToSectionById(sectionId);
    }
  };

  const isItemActive = (item) =>
    item.route
      ? location.pathname === item.route
      : location.pathname === "/" && activeSection === item.section;

  const linkClass = (item) =>
    cn(
      "relative py-1 transition-colors duration-200",
      isItemActive(item)
        ? "text-chalk font-semibold after:content-[''] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:rounded-full after:bg-champagne"
        : "text-graphite hover:text-chalk",
    );

  const mobileLinkClass = (item) =>
    cn(
      "min-h-11 flex items-center py-3 transition-colors",
      isItemActive(item)
        ? "text-champagne font-semibold"
        : "text-chalk hover:text-champagne",
    );

  const navLockedLabel = content.ui.nav.lockedDuringExam;
  const navLockNotice = content.ui.examUi.navigationLockedNotice;

  const navItems = [
    {
      key: "home",
      to: "/",
      section: null,
      label: content.ui.nav.home,
      onClick: handleHomeClick,
    },
    {
      key: "sejarah",
      to: "/",
      section: "sejarah",
      scrollTo: "sejarah",
      label: content.ui.nav.history,
      onClick: handleSectionClick("sejarah"),
    },
    {
      key: "kartu-aksara",
      to: "/",
      section: "kartu-aksara",
      scrollTo: "kartu-aksara",
      label: language === "en" ? "Name Card" : "Kartu Aksara",
      onClick: handleSectionClick("kartu-aksara"),
    },
    {
      key: "peta-lontar",
      to: "/",
      section: "peta-lontar",
      scrollTo: "peta-lontar",
      label: content.ui.nav.lontarMap,
      onClick: handleSectionClick("peta-lontar"),
    },
    {
      key: "lab",
      to: "/lab",
      route: "/lab",
      label:
        language === "en" ? content.ui.nav.lab : content.ui.labUi.pageTitle,
      onClick: () => setMobileMenuOpen(false),
    },
    {
      key: "ujian",
      to: "/ujian",
      route: "/ujian",
      label: content.ui.nav.finalExam,
      onClick: () => setMobileMenuOpen(false),
    },
  ];

  const brandInner = (
    <>
      <img
        src={assetUrl(
          theme === "dark"
            ? "/images/logo-mark.webp"
            : "/images/logo-mark-light.webp",
        )}
        alt=""
        width={32}
        height={32}
        decoding="async"
        className="w-6 h-6 min-[360px]:w-7 min-[360px]:h-7 sm:w-8 sm:h-8 object-contain shrink-0"
      />
      <span
        data-nav-wordmark
        className="font-display font-bold text-[1.125rem] min-[360px]:text-[1.25rem] sm:text-[1.425rem] tracking-[-0.03em] leading-none whitespace-nowrap"
      >
        {content.ui.brand.name}
      </span>
      <span
        className="hidden xl:inline-block h-4 w-px bg-line"
        aria-hidden="true"
      />
      <span
        className="hidden xl:inline font-balinese text-base leading-none text-champagne whitespace-nowrap"
        lang="ban"
      >
        ᬦᬯᬓ᭄ᬱᬭ
      </span>
    </>
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b text-chalk transition-colors duration-300",
        isTransparent
          ? "bg-transparent border-transparent"
          : "bg-obsidian/96 lg:bg-obsidian/84 lg:backdrop-blur-md border-line",
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-chalk focus:text-obsidian focus:px-3 focus:py-2 focus:rounded-[4px] focus:text-xs focus:font-semibold"
      >
        Skip to content
      </a>

      <div className="max-w-7xl mx-auto nv-safe-x h-[var(--nv-nav-h)] flex items-center justify-between gap-2 sm:gap-4">
        {isExamActive ? (
          <div
            aria-disabled="true"
            title={navLockNotice}
            className="flex items-center gap-2 sm:gap-2.5 text-chalk cursor-not-allowed select-none shrink-0"
          >
            {brandInner}
          </div>
        ) : (
          <Link
            to="/"
            onClick={handleHomeClick}
            className="flex items-center gap-2 sm:gap-2.5 text-chalk hover:text-champagne transition-colors shrink-0"
          >
            {brandInner}
          </Link>
        )}

        <nav
          aria-label="Primary"
          className="flex items-center gap-1.5 min-[360px]:gap-2 sm:gap-3 lg:gap-4 xl:gap-5 shrink-0"
        >
          <div className="hidden lg:flex items-center gap-4 xl:gap-5 2xl:gap-6 text-[13px] xl:text-[13.5px] font-medium tracking-[-0.005em] whitespace-nowrap">
            {navItems.map((item) =>
              isExamActive ? (
                <span
                  key={item.key}
                  aria-disabled="true"
                  title={navLockedLabel}
                  className="py-1 inline-flex items-center gap-1.5 text-graphite cursor-not-allowed select-none"
                >
                  <Lock
                    className="w-3 h-3 text-champagne shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
              ) : (
                <Link
                  key={item.key}
                  to={item.to}
                  replace={
                    Boolean(item.scrollTo) && location.pathname === "/"
                  }
                  state={
                    item.scrollTo ? { scrollTo: item.scrollTo } : undefined
                  }
                  onClick={item.onClick}
                  className={linkClass(item)}
                >
                  {item.label}
                </Link>
              ),
            )}
          </div>

          <span
            className="hidden lg:inline-block h-4 w-px bg-line"
            aria-hidden="true"
          />

          <div
            className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.005em] text-chalk"
            title={content.ui.nav.progressLabel}
          >
            <span
              aria-hidden="true"
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                completedChapters.length > 0 ? "bg-sage-light" : "bg-tridatu",
              )}
            />
            <span className="hidden xl:inline text-graphite">
              {content.ui.nav.progressLabel}
            </span>
            <span className="tabular-nums font-semibold">
              {completedChapters.length}/4
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 min-[375px]:w-11 min-[375px]:h-11 sm:w-10 sm:h-10 border border-line rounded-[8px] text-chalk hover:bg-obsidian-elevated transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>

      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden fixed inset-0 top-[var(--nv-nav-h)] z-0 bg-black/45"
          />
          <div
            id="mobile-nav-drawer"
            className="lg:hidden relative z-10 border-t border-line bg-obsidian/98 text-chalk nv-safe-x py-2 flex flex-col text-[15px] font-medium tracking-[-0.01em] max-h-[calc(100dvh-var(--nv-nav-h))] overflow-y-auto overscroll-contain"
          >
            {isExamActive && (
              <div
                role="status"
                className="flex items-start gap-2.5 px-3 py-2.5 mt-1 mb-2 rounded-[8px] border border-champagne/40 bg-obsidian-well text-xs leading-relaxed text-chalk"
              >
                <Lock
                  className="w-3.5 h-3.5 text-champagne shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{navLockNotice}</span>
              </div>
            )}
            <div className="sm:hidden flex items-center justify-between gap-3 min-h-11 py-3 border-b border-line text-[13.5px]">
              <span className="inline-flex items-center gap-2 text-graphite">
                <span
                  aria-hidden="true"
                  className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    completedChapters.length > 0
                      ? "bg-sage-light"
                      : "bg-tridatu",
                  )}
                />
                {content.ui.nav.progressLabel}
              </span>
              <span className="tabular-nums font-semibold text-chalk">
                {completedChapters.length}/4
              </span>
            </div>
            {navItems.map((item, idx) => {
              const isLast = idx === navItems.length - 1;
              if (isExamActive) {
                return (
                  <span
                    key={item.key}
                    aria-disabled="true"
                    title={navLockedLabel}
                    className={cn(
                      "min-h-11 flex items-center gap-2 py-3 text-graphite cursor-not-allowed select-none",
                      !isLast && "border-b border-line",
                    )}
                  >
                    <Lock
                      className="w-3.5 h-3.5 text-champagne shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>
                );
              }
              return (
                <Link
                  key={item.key}
                  to={item.to}
                  replace={
                    Boolean(item.scrollTo) && location.pathname === "/"
                  }
                  state={
                    item.scrollTo ? { scrollTo: item.scrollTo } : undefined
                  }
                  onClick={item.onClick}
                  className={cn(
                    mobileLinkClass(item),
                    !isLast && "border-b border-line",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </>
      )}
    </header>
  );
}
