import { motion, AnimatePresence } from 'framer-motion'
import { TableSkeleton } from './Skeleton.jsx'
import EmptyState from './EmptyState.jsx'
import { Inbox } from 'lucide-react'

// columns: [{ key, header, render?(row), className?, align? }]
export default function DataTable({ columns, rows, loading = false, emptyTitle = 'Nada por aqui', emptyDescription, onRowClick }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-ink-100 dark:border-ink-800">
            {columns.map((c) => (
              <th
                key={c.key}
                className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-400 ${c.align === 'right' ? 'text-right' : ''} ${c.className || ''}`}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="p-0">
                <TableSkeleton rows={6} cols={columns.length} />
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <EmptyState icon={Inbox} title={emptyTitle} description={emptyDescription} />
              </td>
            </tr>
          ) : (
            <AnimatePresence initial={false}>
              {rows.map((row, i) => (
                <motion.tr
                  key={row.id || i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`border-b border-ink-50 transition-colors hover:bg-ink-50/70 dark:border-ink-800/60 dark:hover:bg-ink-800/40 ${onRowClick ? 'cursor-pointer' : ''}`}
                >
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={`px-4 py-3 text-ink-700 dark:text-ink-200 ${c.align === 'right' ? 'text-right' : ''} ${c.cellClassName || ''}`}
                    >
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                </motion.tr>
              ))}
            </AnimatePresence>
          )}
        </tbody>
      </table>
    </div>
  )
}