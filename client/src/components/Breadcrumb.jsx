import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import { navItems } from '../utils/nav.js'

const labels = Object.fromEntries(navItems.map((n) => [n.to, n.label]))

export default function Breadcrumb() {
  const { pathname } = useLocation()
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length <= 1) return null

  const crumbs = []
  let acc = ''
  parts.forEach((p, i) => {
    acc += '/' + p
    const isLast = i === parts.length - 1
    const label = labels[acc] || (labels[acc + '/'] ) || decodeURIComponent(p)
    crumbs.push({ to: acc, label: label === acc ? decodeURIComponent(p) : label, isLast })
  })

  return (
    <nav className="flex items-center gap-1 text-xs text-ink-400">
      <Link to="/app" className="flex items-center hover:text-emerald-600">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {crumbs.map((c, i) => (
        <span key={i} className="flex items-center gap-1">
          <ChevronRight className="h-3.5 w-3.5 text-ink-300" />
          {c.isLast ? (
            <span className="font-medium text-ink-600 dark:text-ink-300">{c.label}</span>
          ) : (
            <Link to={c.to} className="hover:text-emerald-600">
              {c.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  )
}