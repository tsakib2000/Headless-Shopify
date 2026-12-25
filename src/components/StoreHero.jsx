import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import heroImage from '@/assets/technology-hero.jpg'
import { Button } from '@/components/ui/button'

export default function StoreHero() {
  return (
    <div className="page-width pt-4 sm:pt-6">
      <section
        className="relative isolate overflow-hidden rounded-3xl border bg-card md:min-h-[clamp(30rem,42vw,40rem)]"
        aria-labelledby="hero-title"
      >
        <div className="relative aspect-[1.5] md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[68%]">
          <img
            className="size-full object-cover object-[58%_center]"
            src={heroImage}
            alt="A blue smartphone, a silver camera drone, and wireless earbuds"
            width={1536}
            height={1024}
            fetchPriority="high"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-card via-card/30 to-transparent md:bg-linear-to-r md:via-card/40 md:to-transparent md:to-60%"
          />
        </div>
        <div
          aria-hidden="true"
          className="grid-texture pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_left,black,transparent_70%)]"
        />

        <div className="relative z-10 flex flex-col items-start justify-center px-6 pt-2 pb-8 sm:px-10 md:min-h-[inherit] md:max-w-[56%] md:px-[clamp(2.5rem,5vw,5rem)] md:py-16">
          <span className="eyebrow inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1.5 backdrop-blur">
            <span className="size-1.5 rounded-full bg-primary motion-safe:animate-pulse" />
            Phones · Drones · Audio · Desk
          </span>
          <h1
            id="hero-title"
            className="mt-6 font-display text-[clamp(3rem,10vw,5.5rem)] leading-[0.88] font-semibold tracking-[-0.06em] md:text-[clamp(3.75rem,6.8vw,7rem)]"
          >
            Tech for
            <br />
            <span className="bg-linear-to-r from-primary to-[oklch(0.85_0.17_150)] bg-clip-text text-transparent">what’s next.</span>
          </h1>
          <p className="mt-6 max-w-[34ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            Find your next phone, take to the skies, or upgrade your everyday setup.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/shop">Shop all tech <ArrowRight /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-background/40 backdrop-blur">
              <Link to="/shop?category=drones">Browse drones</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
