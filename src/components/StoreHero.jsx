import { useRef } from 'react'
import { Link } from 'react-router'
import budsImage from '@/assets/hero-buds.webp'
import droneImage from '@/assets/hero-drone.webp'
import phoneImage from '@/assets/hero-phone.webp'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Positions are in em, relative to the headline, so the products keep overlapping
// the same letters at every screen size. `depth` is how far each one follows the pointer.
const products = [
  {
    label: 'Phones',
    category: 'phones',
    image: phoneImage,
    width: 472,
    height: 574,
    depth: 14,
    place: 'top-[0.98em] left-[0.93em] w-[0.6em] sm:top-[0.32em] sm:left-[2.34em] sm:w-[0.6em]',
    labelPlace: 'bottom-[10%] left-[24%]',
    delay: '[animation-delay:120ms]',
  },
  {
    label: 'Drones',
    category: 'drones',
    image: droneImage,
    width: 736,
    height: 314,
    depth: 30,
    place: '-top-[0.4em] left-[0.36em] w-[1.08em] sm:-top-[0.2em] sm:left-[1.32em] sm:w-[0.98em]',
    labelPlace: '-top-[4%] left-[2%]',
    delay: '[animation-delay:300ms]',
  },
  {
    label: 'Audio',
    category: 'audio',
    image: budsImage,
    width: 316,
    height: 300,
    depth: 22,
    place: 'top-[1.38em] left-[0.02em] w-[0.42em] sm:top-[0.62em] sm:left-[0.36em] sm:w-[0.42em]',
    labelPlace: '-bottom-[6%] -right-[12%]',
    delay: '[animation-delay:0ms]',
  },
]

export default function StoreHero() {
  const sectionRef = useRef(null)

  function trackPointer(event) {
    if (event.pointerType !== 'mouse') return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const { style } = sectionRef.current
    style.setProperty('--pointer-x', ((event.clientX - left) / width - 0.5).toFixed(3))
    style.setProperty('--pointer-y', ((event.clientY - top) / height - 0.5).toFixed(3))
  }

  function resetPointer() {
    sectionRef.current.style.setProperty('--pointer-x', 0)
    sectionRef.current.style.setProperty('--pointer-y', 0)
  }

  return (
    <section
      ref={sectionRef}
      onPointerMove={trackPointer}
      onPointerLeave={resetPointer}
      aria-labelledby="hero-title"
      className="relative isolate -mt-(--header-height) flex flex-col overflow-hidden pt-(--header-height) bg-[radial-gradient(ellipse_75%_70%_at_58%_42%,#1f7bff_0%,#0b4fd0_42%,#062a80_78%,#041c5c_100%)] sm:min-h-[min(100svh,64rem,80vw)]"
    >
      <div className="flex flex-1 items-center justify-center pt-28 pb-14 sm:py-4">
        <div className="relative w-fit text-[min(56vw,34svh)] leading-[0.8] sm:mt-[0.24em] sm:mr-[0.16em] sm:mb-[0.3em] sm:text-[min(30vw,52svh)]">
          <h1
            id="hero-title"
            className="font-display font-bold tracking-[-0.07em] text-[#eef4ff] select-none sm:whitespace-nowrap"
          >
            Lift <br className="sm:hidden" />off
          </h1>

          {products.map(({ label, category, image, width, height, depth, place, labelPlace, delay }) => (
            <Link
              key={category}
              to={`/shop?${new URLSearchParams({ category })}`}
              style={{ '--depth': `${depth}px` }}
              className={cn(
                'group absolute rounded-3xl outline-none',
                'motion-safe:translate-x-[calc(var(--pointer-x,0)*var(--depth))] motion-safe:translate-y-[calc(var(--pointer-y,0)*var(--depth))] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out',
                place,
              )}
            >
              <span className={cn('relative block motion-safe:animate-[lift-off_1.1s_cubic-bezier(0.16,1,0.3,1)_both]', delay)}>
                <img
                  src={image}
                  alt=""
                  width={width}
                  height={height}
                  fetchPriority="high"
                  className="h-auto w-full drop-shadow-[0_0.05em_0.05em_rgb(2_16_60/0.55)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-translate-y-[4%] motion-safe:group-focus-visible:-translate-y-[4%]"
                />
                <span
                  className={cn(
                    'absolute rounded-full bg-white px-3 py-1.5 text-sm leading-none font-medium text-[#062a80] shadow-md transition-colors group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:ring-4 group-focus-visible:ring-primary sm:px-4 sm:py-2',
                    labelPlace,
                  )}
                >
                  {label}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="page-width flex flex-col items-start gap-6 pb-10 sm:flex-row sm:items-end sm:justify-between sm:pb-12">
        <p className="max-w-[36ch] text-lg leading-snug text-balance text-[#eef4ff] sm:text-xl">
          Phones, camera drones, audio and desk tech, ready for wherever you take them.
        </p>
        <Button asChild size="lg" className="focus-visible:ring-white">
          <Link to="/shop">Shop all tech</Link>
        </Button>
      </div>
    </section>
  )
}
