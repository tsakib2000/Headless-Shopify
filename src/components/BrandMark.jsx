import { cn } from '@/lib/utils'

export default function BrandMark({ className }) {
  return (
    <span
      className={cn(
        'relative grid size-8 shrink-0 place-items-center rounded-[0.6rem] bg-primary before:absolute before:size-3.5 before:rotate-45 before:rounded-[0.2rem] before:border-2 before:border-primary-foreground after:absolute after:size-1.5 after:rotate-45 after:bg-primary-foreground',
        className,
      )}
      aria-hidden="true"
    />
  )
}
