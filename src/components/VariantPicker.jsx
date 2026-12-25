import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'

function optionValue(variant, name) {
  return variant.selectedOptions.find((option) => option.name === name)?.value
}

export default function VariantPicker({ options, variants, selectedVariant, onSelect, disabled }) {
  return (
    <div className="space-y-6">
      {options.map(({ name, optionValues }, index) => {
        const earlierOptions = options.slice(0, index)
        const laterOptions = options.slice(index + 1)
        const choices = new Map()

        for (const variant of variants) {
          if (!earlierOptions.every((option) =>
            optionValue(variant, option.name) === optionValue(selectedVariant, option.name),
          )) continue

          const value = optionValue(variant, name)
          if (!choices.has(value)) choices.set(value, [])
          choices.get(value).push(variant)
        }

        const currentValue = optionValue(selectedVariant, name)
        const targets = new Map(optionValues.map(({ name: value }) => {
          const matches = choices.get(value) ?? []
          const inStock = matches.find(({ availableForSale }) => availableForSale)
          const exact = matches.find((variant) => laterOptions.every((option) =>
            optionValue(variant, option.name) === optionValue(selectedVariant, option.name),
          ))
          return [value, { next: exact ?? inStock ?? matches[0], inStock: Boolean(inStock) }]
        }))
        const labelId = `variant-option-${index}`

        return (
          <div key={name}>
            <p id={labelId} className="mb-3 text-sm font-medium">
              {name} <span className="ml-1.5 text-muted-foreground">{currentValue}</span>
            </p>
            <ToggleGroup
              type="single"
              spacing={2}
              aria-labelledby={labelId}
              value={currentValue}
              disabled={disabled}
              className="w-full flex-wrap justify-start"
              onValueChange={(value) => {
                const target = value && targets.get(value)?.next
                if (target) onSelect(target.id)
              }}
            >
              {optionValues.map(({ name: value }) => {
                const { next, inStock } = targets.get(value)
                return (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    disabled={!next}
                    className={cn(
                      'h-auto min-h-11 flex-none rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-none [overflow-wrap:anywhere] hover:border-foreground/30 hover:bg-card',
                      'data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground',
                      !inStock && 'border-dashed text-muted-foreground',
                    )}
                  >
                    {value}
                    {!inStock && <span className="text-xs font-normal opacity-80">{next ? 'Sold out' : 'Unavailable'}</span>}
                  </ToggleGroupItem>
                )
              })}
            </ToggleGroup>
          </div>
        )
      })}
    </div>
  )
}
