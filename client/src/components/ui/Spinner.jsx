import { Loader2 } from 'lucide-react'

export default function Spinner({ size = 24, className = '' }) {
  return <Loader2 className={`animate-spin text-emerald-600 dark:text-emerald-500 ${className}`} style={{ width: size, height: size }} />
}

export function FullScreenLoader({ label = 'Carregando…' }) {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="flex flex-col items-center gap-3">
        <Spinner size={32} />
        <p className="text-sm text-ink-400">{label}</p>
      </div>
    </div>
  )
}