import CatalogSpotlight from '@/components/home/CatalogSpotlight.jsx'
import CategoryBento from '@/components/home/CategoryBento.jsx'
import Marquee from '@/components/home/Marquee.jsx'
import SetupFinder from '@/components/home/SetupFinder.jsx'
import StoreHero from '@/components/StoreHero.jsx'

export default function HomePage() {
  return (
    <div className="pb-20 sm:pb-28">
      <StoreHero />
      <Marquee />
      <CategoryBento />
      <CatalogSpotlight />
      <SetupFinder />
    </div>
  )
}
