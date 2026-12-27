import Header from './sections/Header'
import Hero from './sections/Hero'
import HistorySection from './sections/HistorySection'
import NameCardStudio from './sections/NameCardStudio'
import LearningPathSelector from './sections/LearningPathSelector'

export default function Home() {
  return (
    <>
      <Header />

      <Hero />
      <HistorySection />
      <NameCardStudio />
      <LearningPathSelector />
    </>
  )
}
