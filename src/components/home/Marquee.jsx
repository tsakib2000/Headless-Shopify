import { Asterisk } from 'lucide-react'

const words = ['Foldables', 'Camera drones', 'Noise cancelling', 'Mechanical keys', 'Flagship phones', '4K displays', 'Earbuds', 'USB-C hubs']

function Row({ hidden = false }) {
  return (
    <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {words.map((word) => (
        <li key={word} className="flex items-center gap-8 font-display text-2xl font-medium tracking-[-0.03em] whitespace-nowrap sm:text-4xl">
          {word}
          <Asterisk className="size-6 text-primary sm:size-8" aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
}

/** Infinite ticker of what the store carries. Pauses on hover and stops for reduced-motion users. */
export default function Marquee() {
  return (
    <section aria-label="What we carry" className="group my-14 overflow-hidden border-y bg-card/40 py-5 sm:my-20 sm:py-7">
      <div className="flex w-max motion-safe:animate-[marquee_40s_linear_infinite] group-hover:[animation-play-state:paused]">
        <Row />
        <Row hidden />
      </div>
    </section>
  )
}
