import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, X } from 'lucide-react'
import { navItems } from '../utils/nav.js'
import { useCan } from '../hooks/useCan.js'
import { canAny } from '../utils/permissions.js'

const Logo = ({ collapsed }) => (
  <div className="flex items-center gap-2.5">
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-600 font-extrabold text-white shadow-sm">K</span>
    {!collapsed && (
      <div className="leading-tight">
        <p className="text-sm font-bold text-ink-900 dark:text-ink-50">Kippo <span className="text-emerald-600">ERP</span></p>
        <p className="text-[10px] uppercase tracking-wider text-ink-400">Gestão integrada</p>
      </div>
    )}
  </div>
)

export default function Sidebar({ collapsed, onToggle, mobileOpen, onCloseMobile }) {
  const { role } = useCan()
  const items = navItems.filter((it) => it.module === 'dashboard' || canAny(role, it.module))

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-4">
        <Logo collapsed={collapsed} />
        <button onClick={onCloseMobile} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 lg:hidden dark:hover:bg-ink-800">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3 no-scrollbar">
        {items.map((it) => {
          const Icon = it.icon
          return (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                    : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-ink-100'
                } ${collapsed ? 'lg:justify-center' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span layoutId="sidebar-active" className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-emerald-600" />
                  )}
                  <Icon className="h-5 w-5 shrink-0" />
                  {!collapsed && <span className="truncate">{it.label}</span>}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="hidden border-t border-ink-100 p-3 dark:border-ink-800 lg:block">
        <button
          onClick={onToggle}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-500 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-800 ${collapsed ? 'justify-center' : ''}`}
        >
          <ChevronLeft className={`h-4 w-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          {!collapsed && <span>Recolher</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop */}
      <aside
        className={`hidden lg:flex shrink-0 flex-col border-r border-ink-100 bg-white transition-[width] duration-300 dark:border-ink-800 dark:bg-ink-900 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {content}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed left-0 top-0 z-50 h-full w-64 border-r border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-900 lg:hidden"
            >
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}