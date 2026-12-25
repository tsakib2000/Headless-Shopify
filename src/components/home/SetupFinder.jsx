import { ArrowRight, Check, Headphones, Keyboard, Plane, Smartphone } from 'lucide-react'
import { Link } from 'react-router'
import audioImage from '@/assets/category-audio.jpg'
import deskImage from '@/assets/category-desk-tech.jpg'
import dronesImage from '@/assets/category-drones.jpg'
import phonesImage from '@/assets/category-phones.jpg'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import SectionHeading from './SectionHeading.jsx'

// Buying guidance per use case. Generic advice only — no product claims.
const setups = [
  {
    id: 'create',
    label: 'I create',
    icon: Smartphone,
    category: 'phones',
    image: phonesImage,
    headline: 'A pocket studio.',
    copy: 'Shoot, edit and post from one device. Start with the camera, then make sure the battery keeps up.',
    checks: ['Multiple rear lenses', 'Plenty of storage for video', 'All-day battery'],
  },
  {
    id: 'explore',
    label: 'I explore',
    icon: Plane,
    category: 'drones',
    image: dronesImage,
    headline: 'Get the wide shot.',
    copy: 'A camera drone changes how you see a trip. Beginners should favour stability and simple controls.',
    checks: ['Stabilised gimbal camera', 'Spare batteries for longer sessions', 'Check local flying rules'],
  },
  {
    id: 'listen',
    label: 'I listen',
    icon: Headphones,
    category: 'audio',
    image: audioImage,
    headline: 'Tune out the noise.',
    copy: 'Commutes, flights, focus blocks — the right pair disappears until you need it.',
    checks: ['Noise cancelling for travel', 'Comfortable for long wear', 'Multipoint pairing'],
  },
  {
    id: 'focus',
    label: 'I focus',
    icon: Keyboard,
    category: 'desk tech',
    image: deskImage,
    headline: 'Build a better desk.',
    copy: 'Small upgrades compound: a good keyboard, a sharper display and one cable to dock it all.',
    checks: ['A keyboard you enjoy typing on', 'A display sized for your desk', 'One hub for every port'],
  },
]

export default function SetupFinder() {
  return (
    <section className="page-width mt-20 sm:mt-28" aria-labelledby="setup-title">
      <SectionHeading id="setup-title" eyebrow="Find your setup" title="What are you into?" />

      <Tabs defaultValue={setups[0].id} className="mt-8 gap-6">
        <TabsList className="h-auto! w-full flex-wrap justify-start gap-2 rounded-none bg-transparent p-0">
          {setups.map(({ id, label, icon: Icon }) => (
            <TabsTrigger
              key={id}
              value={id}
              className="h-11! flex-none cursor-pointer rounded-full! border! border-border! px-5 text-sm data-[state=active]:border-primary! data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground!"
            >
              <Icon /> {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {setups.map(({ id, category, image, headline, copy, checks }) => (
          <TabsContent
            key={id}
            value={id}
            className="grid overflow-hidden rounded-3xl border bg-card md:grid-cols-2 motion-safe:data-[state=active]:animate-in motion-safe:data-[state=active]:fade-in-0 motion-safe:data-[state=active]:slide-in-from-bottom-2"
          >
            <div className="relative aspect-[1.4] md:order-2 md:aspect-auto md:min-h-[26rem]">
              <img className="absolute inset-0 size-full object-cover" src={image} alt="" width={724} height={543} loading="lazy" />
              <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-card to-transparent to-40% md:bg-linear-to-r" />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
              <h3 className="font-display text-3xl font-semibold tracking-[-0.045em] sm:text-5xl">{headline}</h3>
              <p className="mt-4 max-w-[42ch] leading-relaxed text-muted-foreground">{copy}</p>
              <p className="eyebrow mt-8">Look for</p>
              <ul className="mt-3 space-y-2.5">
                {checks.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <Button asChild size="lg" className="mt-8 self-start">
                <Link to={`/shop?${new URLSearchParams({ category })}`}>Shop {category} <ArrowRight /></Link>
              </Button>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}
