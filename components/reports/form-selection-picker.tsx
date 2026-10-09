'use client'

export interface FormSelectionGroup {
  title: string
  pillClass?: string
  options: { code: string; label: string }[]
}

export default function FormSelectionPicker({
  groups,
  selected,
  onToggle,
  selectAllLabel,
  onSetAll,
}: {
  groups: FormSelectionGroup[]
  selected: string[]
  onToggle: (code: string) => void
  selectAllLabel?: string
  onSetAll?: (codes: string[]) => void
}) {
  const options = groups.flatMap((group) => group.options)
  const allSelected = options.length > 0 && options.every((option) => selected.includes(option.code))

  return (
    <div>
      {selectAllLabel && onSetAll && (
        <label className="mb-4 flex cursor-pointer items-center gap-2 border-b border-border pb-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={() => onSetAll(allSelected ? [] : options.map((option) => option.code))}
            className="h-4 w-4 accent-[var(--teal)]"
          />
          {selectAllLabel} ({selected.length}/{options.length})
        </label>
      )}
      <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <fieldset key={group.title} className="min-w-0">
            <legend className="mb-2 text-sm font-bold text-[var(--teal)]">{group.title}</legend>
            <div className="max-h-72 space-y-1 overflow-auto">
              {group.options.map((option) => (
                <label key={option.code} className="flex cursor-pointer items-start gap-2 py-1 text-xs">
                  <input
                    type="checkbox"
                    checked={selected.includes(option.code)}
                    onChange={() => onToggle(option.code)}
                    className="mt-0.5 h-3.5 w-3.5 accent-[var(--teal)]"
                  />
                  {group.pillClass && (
                    <span className={`mono rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${group.pillClass}`}>
                      {option.code}
                    </span>
                  )}
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </div>
  )
}
