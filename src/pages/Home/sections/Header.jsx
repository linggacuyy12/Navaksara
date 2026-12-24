export default function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-white/10 px-5 sm:px-10 lg:px-16">
      <a className="flex items-center gap-3 text-lg font-semibold tracking-tight text-chalk no-underline" href="/">
        <span className="grid size-8 place-items-center rounded-full bg-champagne font-balinese text-obsidian">ᬦ</span>
        <span>Navaksara</span>
      </a>
    </header>
  )
}
