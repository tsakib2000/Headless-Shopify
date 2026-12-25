import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import audioImage from '@/assets/category-audio.jpg'
import deskImage from '@/assets/category-desk-tech.jpg'
import dronesImage from '@/assets/category-drones.jpg'
import phonesImage from '@/assets/category-phones.jpg'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import SectionHeading from './SectionHeading.jsx'

const categories = [
  { label: 'Phones', type: 'phones', image: phonesImage, description: 'Smartphones & foldables', index: '01', span: 'col-span-2 lg:row-span-2' },
  { label: 'Drones', type: 'drones', image: dronesImage, description: 'Camera drones & beginner kits', index: '02', span: 'col-span-2' },
  { label: 'Audio', type: 'audio', image: audioImage, description: 'Headphones & earbuds', index: '03' },
  { label: 'Desk tech', type: 'desk tech', image: deskImage, description: 'Keyboards, displays & hubs', index: '04' },
]

export default function CategoryBento() {
  return (
    <section className="page-width" aria-labelledby="category-title">
      <SectionHeading
        id="category-title"
        eyebrow="Categories"
        title="Shop by category"
        action={(
          <Button asChild variant="ghost" className="text-muted-foreground hover:text-foreground">
            <Link to="/shop">View everything <ArrowRight /></Link>
          </Button>
        )}
      />

      <div className="mt-8 grid auto-rows-[13rem] grid-cols-2 gap-3 sm:auto-rows-[16rem] sm:gap-4 lg:grid-cols-4">
        {categories.map(({ label, type, image, description, index, span }) => (
          <Link
            key={type}
            to={`/shop?${new URLSearchParams({ category: type })}`}
            className={cn('group relative isolate flex overflow-hidden rounded-2xl border bg-card', span)}
          >
            <img
              className="absolute inset-0 -z-10 size-full object-cover opacity-75 transition-opacity duration-500 group-hover:opacity-100 motion-safe:transition-[transform,opacity] motion-safe:duration-700 motion-safe:group-hover:scale-105"
              src={image}
              alt=""
              width={724}
              height={543}
              loading="lazy"
            />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/40 to-transparent" />
            <span className="absolute top-4 left-4 font-mono text-xs text-muted-foreground sm:top-5 sm:left-5">{index}</span>
            <div className="mt-auto flex w-full items-end justify-between gap-3 p-4 sm:p-5">
              <div>
                <h3 className="font-display text-xl leading-tight font-semibold tracking-[-0.03em] sm:text-2xl">{label}</h3>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{description}</p>
              </div>
              <span className="grid size-10 shrink-0 place-items-center rounded-full border bg-background/60 backdrop-blur transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="size-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
