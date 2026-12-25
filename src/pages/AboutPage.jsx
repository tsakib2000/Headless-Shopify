import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export default function AboutPage() {
  return (
    <section className="page-width py-10 sm:py-16">
      <div className="grid-texture relative overflow-hidden rounded-3xl border bg-card p-8 sm:p-14">
        <p className="eyebrow">About</p>
        <h1 className="page-heading mt-3 max-w-[16ch]">About Circuit Harbor</h1>
        <p className="mt-6 max-w-[55ch] text-lg/relaxed text-muted-foreground">
          Circuit Harbor brings together phones, camera drones, audio, and desk gear for the way you work, play, and create.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link to="/shop">Shop all tech <ArrowRight /></Link>
        </Button>
      </div>
    </section>
  )
}
