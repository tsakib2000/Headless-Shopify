export default function SectionHeading({ id, eyebrow, title, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="mt-2 font-display text-3xl font-semibold tracking-[-0.045em] sm:text-5xl">{title}</h2>
      </div>
      {action}
    </div>
  )
}
