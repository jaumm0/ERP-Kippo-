import { initials } from '../../utils/format.js'

const palettes = [
  'bg-emerald-600',
  'bg-blue-600',
  'bg-amber-600',
  'bg-teal-600',
  'bg-rose-600',
  'bg-cyan-600',
]

export default function Avatar({ name = '', src, size = 40, className = '' }) {
  const idx = name ? name.charCodeAt(0) % palettes.length : 0
  const style = { width: size, height: size, fontSize: size * 0.36 }
  if (src)
    return <img src={src} alt={name} style={style} className={`rounded-full object-cover ring-2 ring-white dark:ring-ink-900 ${className}`} />
  return (
    <span
      style={style}
      className={`grid place-items-center rounded-full font-semibold text-white ring-2 ring-white dark:ring-ink-900 ${palettes[idx]} ${className}`}
    >
      {initials(name)}
    </span>
  )
}