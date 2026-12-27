import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { ensureGsapPlugins, gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsapMotion"
import HistoryCard from "./HistoryCard"

const NAVBAR_OFFSET = 64

function EraControls({ history, activeIndex, onSelectEra }) {
  const activeEra = history.eras[activeIndex] ?? history.eras[0]

  return (
    <div className="flex flex-col overflow-hidden rounded-[10px] border border-line bg-obsidian-surface sm:flex-row sm:items-center sm:justify-between">
      <div className="grid grid-cols-5 border-b border-line sm:flex sm:items-stretch sm:border-b-0" role="tablist">
        {history.eras.map((era, index) => {
          const isActive = index === activeIndex

          return (
            <button
              className={`min-h-11 border-r border-line px-2 py-3 text-center transition-colors last:border-r-0 sm:px-4 sm:text-left ${isActive ? 'bg-chalk text-obsidian' : 'text-graphite hover:bg-white/5 hover:text-chalk'}`}
              key={era.id}
              onClick={() => onSelectEra(index)}
              role="tab"
              aria-selected={isActive}
              type="button"
            >
              <span className={`block font-mono text-xs font-medium tracking-wide ${isActive ? 'font-semibold text-obsidian' : 'text-champagne'}`}>
                {era.index}
              </span>
              <span className="mt-1 hidden whitespace-nowrap font-mono text-xs sm:block">{era.period}</span>
            </button>
          )
        })}
      </div>

      <div className="flex shrink-0 items-center justify-between sm:ml-auto sm:justify-end sm:border-l sm:border-line">
        <span className="truncate px-4 py-2 font-mono text-xs text-graphite">
          {activeEra.index} / 0{history.eras.length}
          <span className="sm:hidden"> · {activeEra.period}</span>
        </span>
        <div className="flex shrink-0 items-center">
          <button
            className="inline-flex size-11 items-center justify-center border-l border-line text-lg text-chalk transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-35 sm:size-12"
            onClick={() => onSelectEra(activeIndex - 1)}
            disabled={activeIndex === 0}
            type="button"
            aria-label={history.prevEraLabel}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            className="inline-flex size-11 items-center justify-center border-l border-line text-lg text-chalk transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-35 sm:size-12"
            onClick={() => onSelectEra(activeIndex + 1)}
            disabled={activeIndex >= history.eras.length - 1}
            type="button"
            aria-label={history.nextEraLabel}
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

function DesktopTimeline({ history, language }) {
  const runwayRef = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const progressBarRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [metrics, setMetrics] = useState({ maxTranslate: 0, runwayHeight: 0 })
  const totalEras = history.eras.length

  useEffect(() => {
    const measure = () => {
      const track = trackRef.current
      const viewport = viewportRef.current
      if (!track || !viewport) return

      const viewportHeight = Math.max(540, window.innerHeight - NAVBAR_OFFSET)
      const maxTranslate = Math.max(0, track.scrollWidth - viewport.clientWidth)
      const runwayHeight = Math.max(viewportHeight, maxTranslate + viewportHeight)

      setMetrics((previous) => {
        if (previous.maxTranslate === maxTranslate && previous.runwayHeight === runwayHeight) return previous
        return { maxTranslate, runwayHeight }
      })
    }

    measure()
    const observer = new ResizeObserver(measure)
    if (trackRef.current) observer.observe(trackRef.current)
    if (viewportRef.current) observer.observe(viewportRef.current)
    window.addEventListener('resize', measure)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    const runway = runwayRef.current
    const track = trackRef.current
    const bar = progressBarRef.current
    if (!runway || !track) return

    ensureGsapPlugins()
    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: runway,
        start: 'top 64px',
        end: 'bottom bottom',
        scrub: reduce ? false : 0.45,
        onUpdate: (self) => {
          const p = self.progress
          gsap.set(track, { x: -p * metrics.maxTranslate })
          if (bar) {
            gsap.set(bar, { scaleX: 0.2 + p * 0.8 })
          }
          const nextIndex = Math.min(totalEras - 1, Math.max(0, Math.round(p * (totalEras - 1))))
          setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex))
        },
      })
      return () => trigger.kill()
    }, runwayRef)

    return () => ctx.revert()
  }, [metrics.maxTranslate, metrics.runwayHeight, totalEras])

  const scrollToEra = (index) => {
    const runway = runwayRef.current
    if (!runway) return

    const boundedIndex = Math.min(totalEras - 1, Math.max(0, index))
    const stickyHeight = Math.max(540, window.innerHeight - NAVBAR_OFFSET)
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET
    const maxScroll = Math.max(1, runway.offsetHeight - stickyHeight)
    const progress = totalEras > 1 ? boundedIndex / (totalEras - 1) : 0

    window.scrollTo({ top: runwayTop + progress * maxScroll, behavior: 'smooth' })
  }

  return (
    <div className="relative" ref={runwayRef} style={metrics.runwayHeight ? { height: metrics.runwayHeight } : undefined}>
      <div className="sticky top-16 flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-x-clip py-4">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-5 sm:px-10 lg:px-16">
          <EraControls history={history} activeIndex={activeIndex} onSelectEra={scrollToEra} />
          <div className="w-full" ref={viewportRef}>
            <div className="flex w-max gap-6 py-2 will-change-transform" ref={trackRef}>
              {history.eras.map((era) => <HistoryCard era={era} history={history} key={era.id} totalEras={totalEras} />)}
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="h-0.5 flex-1 overflow-hidden bg-line">
              <div ref={progressBarRef} className="h-full origin-left bg-champagne" style={{ transform: 'scaleX(0.2)' }} />
            </div>
            <span className="shrink-0 font-mono text-[10px] tracking-[0.12em] text-graphite uppercase">
              {language === "en" ? "Scroll down or slide tabs to switch eras" : "Gulir ke bawah atau geser tab untuk pindah era"}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function MobileTimeline({ history, language }) {
  const trackRef = useRef(null)
  const drag = useRef({ active: false, startX: 0, startScrollLeft: 0 })
  const [activeIndex, setActiveIndex] = useState(0)
  const [scrollProgress, setScrollProgress] = useState(0)
  const totalEras = history.eras.length

  const updateScroll = () => {
    const track = trackRef.current
    if (!track) return

    const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth)
    setScrollProgress(Math.max(0, Math.min(1, track.scrollLeft / maxScroll)) * 100)

    const cards = Array.from(track.querySelectorAll('[data-era-card]'))
    const trackLeft = track.getBoundingClientRect().left
    let closestIndex = 0
    let closestDistance = Number.POSITIVE_INFINITY

    cards.forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - trackLeft)
      if (distance < closestDistance) {
        closestDistance = distance
        closestIndex = index
      }
    })
    setActiveIndex(closestIndex)
  }

  const scrollToEra = (index) => {
    const track = trackRef.current
    if (!track) return

    const boundedIndex = Math.min(totalEras - 1, Math.max(0, index))
    const card = track.querySelectorAll('[data-era-card]')[boundedIndex]
    if (!card) return

    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' })
    setActiveIndex(boundedIndex)
  }

  const startDrag = (event) => {
    if (event.pointerType !== 'mouse' || !trackRef.current) return
    drag.current = { active: true, startX: event.clientX, startScrollLeft: trackRef.current.scrollLeft }
  }

  const moveDrag = (event) => {
    if (!drag.current.active || !trackRef.current) return
    trackRef.current.scrollLeft = drag.current.startScrollLeft - (event.clientX - drag.current.startX)
  }

  const stopDrag = () => {
    drag.current.active = false
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-5 pb-14 sm:px-10 md:pb-20 lg:px-16">
      <EraControls history={history} activeIndex={activeIndex} onSelectEra={scrollToEra} />
      <div className="space-y-4">
        <div
          className="no-scrollbar flex snap-x snap-mandatory cursor-grab gap-5 overflow-x-auto scroll-smooth pb-2 active:cursor-grabbing"
          onPointerCancel={stopDrag}
          onPointerDown={startDrag}
          onPointerLeave={stopDrag}
          onPointerMove={moveDrag}
          onPointerUp={stopDrag}
          onScroll={updateScroll}
          ref={trackRef}
        >
          {history.eras.map((era) => <HistoryCard era={era} history={history} key={era.id} totalEras={totalEras} />)}
        </div>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center sm:gap-4">
          <div className="h-0.5 w-full overflow-hidden bg-line sm:flex-1">
            <div className="h-full bg-champagne transition-[width] duration-150" style={{ width: `${Math.max(20, scrollProgress)}%` }} />
          </div>
          <span className="shrink-0 font-mono text-[10px] tracking-[0.12em] text-graphite uppercase">
            {language === "en" ? "Swipe cards or slide tabs to switch eras" : "Geser kartu atau tab untuk pindah era"}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function HistoryTimeline({ history, language }) {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia("(min-width: 1024px) and (min-height: 640px)").matches)
  const reduceMotion = prefersReducedMotion()

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px) and (min-height: 640px)")
    const updateLayout = (event) => setIsDesktop(event.matches)
    query.addEventListener("change", updateLayout)
    return () => query.removeEventListener("change", updateLayout)
  }, [])

  return isDesktop && !reduceMotion
    ? <DesktopTimeline history={history} language={language} />
    : <MobileTimeline history={history} language={language} />
}
