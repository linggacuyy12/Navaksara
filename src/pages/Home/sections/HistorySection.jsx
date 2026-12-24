import HistoryCard from './HistoryCard'

const eras = [
  {
    id: 'era-1',
    index: '01',
    period: 'Abad ke-8 M',
    title: 'Jejak Awal di Cetakan Tanah Liat',
    summary: 'Berawal dari pengaruh aksara India kuno (Pallawa dan Pra-Nagari). Bukti tulis paling awal di Bali ditemukan pada cetakan tanah liat kecil (stupika) di Pejeng, Gianyar yang memuat mantra Buddha.',
    keyArtifact: 'Stupika Tanah Liat Pejeng, Gianyar',
    significance: 'Menandai hadirnya tradisi tulis awal di Bali sejak abad ke-8 Masehi.',
    image: '/images/history/01-stupika-pejeng.jpg',
    imageAlt: 'Cetakan tanah liat stupika kuno Pejeng abad ke-8',
    credit: 'Ilustrasi arsip editorial · Navaksara',
  },
  {
    id: 'era-2',
    index: '02',
    period: 'Abad ke-9–10 M',
    title: 'Aksara Bali Kuno di Atas Batu',
    summary: 'Prasasti Sukawana A I (882 M) menjadi bukti tertua berangka tahun. Lalu Prasasti Blanjong (913/914 M) terkenal memakai tulis silang: bahasa Bali Kuno berhuruf Pra-Nagari dan Sanskerta berhuruf Bali Kuno.',
    keyArtifact: 'Prasasti Sukawana A I (882 M) & Blanjong (913/914 M)',
    significance: 'Membuktikan literasi dwibahasa di atas batu pada awal sejarah Bali.',
    image: '/images/history/02-prasasti-blanjong.jpg',
    imageAlt: 'Tugu batu prasasti kuno gaya Blanjong di Sanur',
    credit: 'Ilustrasi arsip editorial · Navaksara',
  },
  {
    id: 'era-3',
    index: '03',
    period: 'Abad ke-11–15 M',
    title: 'Lengkung Membulat di Daun Lontar',
    summary: 'Saat media beralih dari batu ke daun lontar, bentuk aksara berubah membulat agar serat daun tidak mudah sobek ketika digores pisau kecil (pengrupak).',
    keyArtifact: 'Naskah Daun Lontar & Pisau Pengrupak',
    significance: 'Sifat fisik daun lontar melahirkan estetika lengkung khas Aksara Bali.',
    image: '/images/history/03-lontar-pengrupak.jpg',
    imageAlt: 'Naskah daun lontar dan pisau pengrupak di atas meja kayu',
    credit: 'Ilustrasi arsip editorial · Navaksara',
  },
  {
    id: 'era-4',
    index: '04',
    period: '1874–1928',
    title: 'Cetak Logam & Gedong Kirtya',
    summary: 'Aksara Bali mulai dicetak memakai huruf logam (kamus Van der Tuuk, 1897) dan ribuan lontar diselamatkan lewat berdirinya perpustakaan Gedong Kirtya di Singaraja (1928).',
    keyArtifact: 'Kamus Van der Tuuk (1897) & Gedong Kirtya (1928)',
    significance: 'Menyelamatkan ribuan naskah klasik di tengah meluasnya huruf Latin.',
    image: '/images/history/04-gedong-kirtya.jpg',
    imageAlt: 'Rak arsip cakepan lontar di ruang baca heritage Bali',
    credit: 'Ilustrasi arsip editorial · Navaksara',
  },
  {
    id: 'era-5',
    index: '05',
    period: '1957–Kini',
    title: 'Unicode & Ruang Publik Modern',
    summary: 'Pasang Aksara terus diselaraskan lewat Pasamuhan Agung (1957–2023), hadir di Unicode 5.0 (2006) setelah Bali Simbar (1996), dan diwajibkan tampil di ruang publik melalui Pergub Bali No. 80 Tahun 2018.',
    keyArtifact: 'Unicode 5.0 (2006) & Pergub Bali No. 80/2018',
    significance: 'Menjamin Aksara Bali tetap hidup di gawai modern dan jalanan Bali.',
    image: '/images/history/05-ruang-publik-digital.jpg',
    imageAlt: 'Plakat nama jalan berarsitektur batu Bali masa kini',
    credit: 'Ilustrasi arsip editorial · Navaksara',
  },
]

export default function HistorySection() {
  return (
    <section className="scroll-mt-16 border-t border-white/10 bg-surface px-5 py-16 sm:px-10 sm:py-20 lg:px-16" id="sejarah">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-xs font-medium tracking-wider text-champagne uppercase">Sejarah · Jejak yang terus bergerak</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:items-end sm:gap-8">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-chalk sm:text-4xl">Dari tanah liat hingga layar digital.</h2>
          <p className="max-w-xl text-sm leading-7 text-graphite">
            Bentuk dan media tulisan berubah mengikuti zamannya. Cerita yang dibawanya terus menghubungkan generasi.
          </p>
        </div>

        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 sm:mt-10 sm:gap-6">
          {eras.map((era) => <HistoryCard era={era} key={era.id} totalEras={eras.length} />)}
        </div>
        <p className="mt-2 font-mono text-xs tracking-wide text-graphite">Geser mendatar untuk melihat tiap masa.</p>
      </div>
    </section>
  )
}
