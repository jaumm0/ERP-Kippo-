import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

const tones = {
  emerald: 'from-emerald-500/10 to-emerald-500/0 text-emerald-600 dark:text-emerald-400',
  blue: 'from-blue-500/10 to-blue-500/0 text-blue-600 dark:text-blue-400',
  amber: 'from-amber-500/10 to-amber-500/0 text-amber-600 dark:text-amber-400',
  red: 'from-red-500/10 to-red-500/0 text-red-600 dark:text-red-400',
  slate: 'from-ink-500/10 to-ink-500/0 text-ink-600 dark:text-ink-300',
  teal: 'from-teal-500/10 to-teal-500/0 text-teal-600 dark:text-teal-400',
}

export default function StatCard({ icon: Icon, label, value, hint, trend, tone = 'emerald', index = 0 }) {
  const positive = trend != null && trend >= 0
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="card relative overflow-hidden p-5"
    >
      <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone]} blur-xl`} />
      <div className="flex items-start justify-between">
        <span className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${tones[tone]} shadow-sm`}>
          <Icon className="h-5 w-5" />
        </span>
        {trend != null && (
          <span className={`chip ${positive ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' : 'bg-red-50 text-red-600 dark:bg-red-500/10'}`}>
            {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="mt-4 text-sm text-ink-400">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </motion.div>
  )
}