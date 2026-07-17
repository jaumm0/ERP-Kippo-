import { useEffect, useState } from 'react'
import { Bell, Check, Trash2, Package, Receipt, ShoppingCart, UserPlus } from 'lucide-react'
import Dropdown, { DropdownItem } from './ui/Dropdown.jsx'
import { notificationsService } from '../services/notifications.js'
import { formatRelative } from '../utils/format.js'
import { useNavigate } from 'react-router-dom'

const typeIcon = {
  stock: Package,
  bill: Receipt,
  sale: ShoppingCart,
  client: UserPlus,
}
const typeTone = {
  stock: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10',
  bill: 'text-red-600 bg-red-50 dark:bg-red-500/10',
  sale: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10',
  client: 'text-blue-600 bg-blue-50 dark:bg-blue-500/10',
}

export default function NotificationPanel() {
  const [items, setItems] = useState([])
  const navigate = useNavigate()
  const unread = items.filter((n) => !n.read).length

  const load = async () => setItems(await notificationsService.list())
  useEffect(() => {
    load()
  }, [])

  const markAll = async () => {
    await notificationsService.markAllRead()
    load()
  }
  const remove = async (id) => {
    await notificationsService.remove(id)
    load()
  }

  return (
    <Dropdown
      align="right"
      className="w-80 sm:w-96"
      trigger={
        <button className="relative grid h-10 w-10 place-items-center rounded-xl text-ink-500 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-2 top-2 grid h-4 min-w-4 place-items-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </button>
      }
    >
      <div className="flex items-center justify-between px-3 py-2">
        <p className="text-sm font-semibold text-ink-800 dark:text-ink-100">Notificações</p>
        {unread > 0 && (
          <button onClick={markAll} className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline">
            <Check className="h-3.5 w-3.5" /> Marcar todas
          </button>
        )}
      </div>
      <div className="max-h-80 overflow-y-auto">
        {items.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-ink-400">Sem notificações</p>
        ) : (
          items.map((n) => {
            const Icon = typeIcon[n.type] || Bell
            return (
              <div key={n.id} className={`group flex gap-3 px-3 py-2.5 hover:bg-ink-50 dark:hover:bg-ink-800 ${!n.read ? 'bg-emerald-50/40 dark:bg-emerald-500/5' : ''}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${typeTone[n.type] || 'text-ink-500 bg-ink-100'}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink-800 dark:text-ink-100">{n.title}</p>
                  <p className="truncate text-xs text-ink-400">{n.message}</p>
                  <p className="mt-0.5 text-[10px] text-ink-400">{formatRelative(n.createdAt)}</p>
                </div>
                <button onClick={() => remove(n.id)} className="opacity-0 transition group-hover:opacity-100">
                  <Trash2 className="h-3.5 w-3.5 text-ink-400 hover:text-red-500" />
                </button>
              </div>
            )
          })
        )}
      </div>
      <div className="border-t border-ink-100 p-1.5 dark:border-ink-800">
        <DropdownItem onClick={() => navigate('/app/notificacoes')}>Ver todas</DropdownItem>
      </div>
    </Dropdown>
  )
}