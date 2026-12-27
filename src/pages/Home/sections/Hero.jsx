import { useEffect, useRef } from 'react'
import { createRevealContext } from '@/lib/gsapMotion'
import LontarWorkbench from './LontarWorkbench'

export default function Hero({ opened = true }) {
  const heroRef = useRef(null)

  useEffect(() => {
    if (!opened) return undefined
    const context = createRevealContext(heroRef.current, '[data-hero-reveal]', {
      y: 18,
      duration: 0.65,
      stagger: 0.12
    })
    return () => context?.revert()
  }, [opened])

  return (
    <section ref={heroRef} className="mx-auto grid min-h-[calc(100svh-var(--nav-height))] max-w-7xl items-center gap-8 px-5 py-9 sm:grid-cols-2 sm:gap-8 sm:px-10 sm:py-12 lg:gap-14 lg:px-16">
      <div data-hero-reveal className="min-w-0">
        <p className="flex items-center gap-3 font-mono text-xs leading-relaxed font-medium tracking-wide text-graphite uppercase sm:tracking-wider">
          <span className="h-0.5 w-8 shrink-0 tridatu" />
          NAVAKSARA · WARISAN AKSARA BALI
        </p>
        <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight text-chalk sm:text-5xl lg:text-6xl">
          Aksara yang<br />hidup <span className="text-champagne">kembali.</span>
        </h1>
        <p className="mt-5 max-w-lg text-sm leading-7 text-graphite sm:text-base">
          Pelajari sejarah dan cara kerja Aksara Bali lewat contoh yang bisa kamu jelajahi sendiri.
        </p>
        <a className="mt-7 inline-flex min-h-12 items-center gap-3 bg-chalk px-5 font-mono text-xs font-semibold tracking-wider text-obsidian no-underline uppercase transition-colors hover:bg-champagne" href="#lontar-workbench">
          Jelajahi aksara 
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-arrow-down relative size-4 transition-transform duration-250 group-hover:translate-y-0.5" aria-hidden="true"><path d="M12 5v14"></path><path d="m19 12-7 7-7-7"></path></svg>
        </a>
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/15 pt-4 font-mono text-xs tracking-wide text-graphite uppercase sm:mt-10">
          <span><b className="mr-1.5 text-chalk">18</b> Aksara Wianjana</span>
          <span><b className="mr-1.5 text-chalk">03</b> Contoh kata</span>
          <span><b className="mr-1.5 text-chalk">01</b> Warisan hidup</span>
        </div>
      </div>

      <div data-hero-reveal>
        <LontarWorkbench />
      </div>
    </section>
  )
}
