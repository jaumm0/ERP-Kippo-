const tones = {
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  slate: 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300',
  ink: 'bg-ink-200 text-ink-700 dark:bg-ink-800 dark:text-ink-400',
  teal: 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400',
}

export default function Badge({ tone = 'slate', children, dot = false, className = '' }) {
  return (
    <span className={`chip ${tones[tone] || tones.slate} ${className}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  )
}