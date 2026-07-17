import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, perPage, total, onPageChange, onPerPageChange }) {
  if (total === 0) return null
  const from = (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)
  const pages = pagesList(page, totalPages)

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-100 dark:border-ink-800 px-4 py-3 sm:flex-row">
      <div className="flex items-center gap-3 text-xs text-ink-400">
        <span>
          {from}–{to} de {total}
        </span>
        {onPerPageChange && (
          <select
            value={perPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
            className="rounded-lg border border-ink-200 bg-transparent px-2 py-1 text-xs dark:border-ink-700"
          >
            {[10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}/página
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="grid h-8 w-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 disabled:opacity-40 dark:hover:bg-ink-800"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((p, i) =>
          p === '…' ? (
            <span key={i} className="px-2 text-ink-400">…</span>
          ) : (
            <button
              key={i}
              onClick={() => onPageChange(p)}
              className={`h-8 min-w-8 rounded-lg px-2 text-xs font-medium transition ${
                p === page
                  ? 'bg-emerald-600 text-white'
                  : 'text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800'
              }`}
            >
              {p}
            </button>
          ),
        )}
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="grid h-8 w-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 disabled:opacity-40 dark:hover:bg-ink-800"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

function pagesList(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const out = [1]
  if (current > 3) out.push('…')
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) out.push(p)
  if (current < total - 2) out.push('…')
  out.push(total)
  return out
}