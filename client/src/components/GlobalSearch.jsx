import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Users, Package, ShoppingCart, UserCog, X } from 'lucide-react'
import { useDebounce } from '../hooks/useDebounce.js'
import { globalSearch } from '../services/search.js'

const groups = [
  { key: 'clients', label: 'Clientes', icon: Users },
  { key: 'products', label: 'Produtos', icon: Package },
  { key: 'sales', label: 'Pedidos', icon: ShoppingCart },
  { key: 'users', label: 'Usuários', icon: UserCog },
]

export default function GlobalSearch() {
  const [q, setQ] = useState('')
  const [focused, setFocused] = useState(false)
  const debounced = useDebounce(q, 250)
  const navigate = useNavigate()
  const results = globalSearch(debounced)
  const total = Object.values(results).reduce((s, arr) => s + arr.length, 0)

  const go = (to) => {
    navigate(to)
    setQ('')
    setFocused(false)
  }

  return (
    <div className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        placeholder="Buscar clientes, produtos, pedidos…"
        className="input-base h-10 pl-9 pr-9 text-sm"
      />
      {q && (
        <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
          <X className="h-4 w-4" />
        </button>
      )}

      {focused && debounced && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-ink-200 bg-white shadow-soft-lg dark:border-ink-700 dark:bg-ink-900">
          {total === 0 ? (
            <p className="p-4 text-center text-sm text-ink-400">Nenhum resultado para "{debounced}"</p>
          ) : (
            groups.map((g) =>
              results[g.key].length ? (
                <div key={g.key} className="border-b border-ink-100 last:border-0 dark:border-ink-800">
                  <p className="px-3 pt-2 text-[10px] font-semibold uppercase tracking-wider text-ink-400">{g.label}</p>
                  {results[g.key].map((r) => (
                    <button
                      key={r.id}
                      onMouseDown={() => go(r.to)}
                      className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-ink-50 dark:hover:bg-ink-800"
                    >
                      <g.icon className="h-4 w-4 text-ink-400" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-800 dark:text-ink-100">{r.label}</p>
                        <p className="truncate text-xs text-ink-400">{r.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : null,
            )
          )}
        </div>
      )}
    </div>
  )
}