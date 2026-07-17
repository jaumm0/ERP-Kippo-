import { useEffect, useState } from 'react'
import { Bell, Check, Trash2, Package, Receipt, ShoppingCart, UserPlus, CheckCheck } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import { Card, Button, Badge, EmptyState, ConfirmDialog } from '../components/ui/index.js'
import { notificationsService } from '../services/notifications.js'
import { useToast } from '../context/ToastContext.jsx'
import { formatRelative, formatDateTime } from '../utils/format.js'

const typeIcon = { stock: Package, bill: Receipt, sale: ShoppingCart, client: UserPlus }
const typeTone = { stock: 'amber', bill: 'red', sale: 'emerald', client: 'blue' }
const typeLabel = { stock: 'Estoque', bill: 'Conta', sale: 'Venda', client: 'Cliente' }
// Classes estáticas (Tailwind JIT não gera classes construídas dinamicamente).
const iconBox = {
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10',
  red: 'bg-red-50 text-red-600 dark:bg-red-500/10',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10',
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10',
}

export default function Notifications() {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => { setLoading(true); setItems(await notificationsService.list()); setLoading(false) }
  useEffect(() => { load() }, [])

  const markAll = async () => { await notificationsService.markAllRead(); toast.success('Todas marcadas como lidas.'); load() }
  const markRead = async (n) => { await notificationsService.markRead(n.id); load() }
  const remove = async () => { setDeleting(true); try { await notificationsService.remove(toDelete.id); toast.success('Notificação removida.'); setToDelete(null); load() } finally { setDeleting(false) } }

  const unread = items.filter((n) => !n.read).length

  return (
    <div className="space-y-5">
      <PageHeader title="Notificações" subtitle={`${unread} não lida(s) de ${items.length}`} icon={Bell}
        actions={unread > 0 && <Button variant="outline" onClick={markAll}><CheckCheck className="h-4 w-4" /> Marcar todas como lidas</Button>} />

      <Card>
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-ink-100 dark:bg-ink-800" />)}</div>
        ) : items.length === 0 ? (
          <EmptyState icon={Bell} title="Sem notificações" description="Você está em dia! Novos alertas aparecerão aqui." />
        ) : (
          <div className="divide-y divide-ink-50 dark:divide-ink-800">
            {items.map((n) => {
              const Icon = typeIcon[n.type] || Bell
              return (
                <div key={n.id} className={`group flex items-start gap-4 p-4 transition ${!n.read ? 'bg-emerald-50/40 dark:bg-emerald-500/5' : ''}`}>
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconBox[typeTone[n.type]]}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-ink-800 dark:text-ink-100">{n.title}</p>
                      <Badge tone={typeTone[n.type]}>{typeLabel[n.type]}</Badge>
                      {!n.read && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
                    </div>
                    <p className="mt-0.5 text-sm text-ink-500 dark:text-ink-300">{n.message}</p>
                    <p className="mt-1 text-xs text-ink-400">{formatDateTime(n.createdAt)} · {formatRelative(n.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 gap-1 opacity-0 transition group-hover:opacity-100">
                    {!n.read && <button onClick={() => markRead(n)} className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 hover:text-emerald-600 dark:hover:bg-ink-800"><Check className="h-4 w-4" /></button>}
                    <button onClick={() => setToDelete(n)} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={deleting}
        message="Remover esta notificação?" confirmLabel="Remover" />
    </div>
  )
}