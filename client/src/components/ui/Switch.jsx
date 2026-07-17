export default function Switch({ checked, onChange, label, description, disabled }) {
  return (
    <label className={`flex cursor-pointer items-center justify-between gap-3 ${disabled ? 'opacity-50' : ''}`}>
      {(label || description) && (
        <span>
          {label && <span className="block text-sm font-medium text-ink-700 dark:text-ink-200">{label}</span>}
          {description && <span className="block text-xs text-ink-400">{description}</span>}
        </span>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-emerald-600' : 'bg-ink-300 dark:bg-ink-700'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`}
        />
      </button>
    </label>
  )
}