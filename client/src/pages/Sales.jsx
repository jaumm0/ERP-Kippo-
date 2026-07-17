import { useEffect, useMemo, useState } from 'react'
import {
  ShoppingCart, Plus, Search, Trash2, Eye, X, Package,
} from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import { Card, Button, Input, Select, Badge, DataTable, Pagination, Modal, ConfirmDialog, EmptyState } from '../components/ui/index.js'
import { salesService, calcTotals } from '../services/sales.js'
import { clientsService, productsService } from '../services/modules.js'
import { useToast } from '../context/ToastContext.jsx'
import { useCan } from '../hooks/useCan.js'
import { useAuth } from '../context/AuthContext.jsx'
import { notificationsService } from '../services/notifications.js'
import { paginate, formatCurrency, formatDateTime } from '../utils/format.js'

const statusTone = { pendente: 'amber', pago: 'emerald', cancelado: 'red', emitido: 'blue' }
const statusOptions = ['pendente', 'pago', 'cancelado', 'emitido']
const payments = ['Pix', 'Cartão', 'Boleto', 'Dinheiro', 'Transferência']

export default function Sales() {
  const toast = useToast()
  const { can } = useCan()
  const { user } = useAuth()
  const [rows, setRows] = useState([])
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [form, setForm] = useState({ clientId: '', items: [], discount: 0, freight: 0, taxRate: 10, status: 'pendente', payment: 'Pix' })
  const [pickedProduct, setPickedProduct] = useState('')

  const load = async () => {
    setLoading(true)
    const [s, c, p] = await Promise.all([salesService.list(), clientsService.list(), productsService.list()])
    setRows(s); setClients(c); setProducts(p); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    let r = [...rows]
    if (statusFilter) r = r.filter((s) => s.status === statusFilter)
    if (search) {
      const q = search.toLowerCase()
      r = r.filter((s) => s.number.toLowerCase().includes(q) || (s.clientName || '').toLowerCase().includes(q))
    }
    return r
  }, [rows, statusFilter, search])
  const paged = paginate(filtered, { page, perPage })
  useEffect(() => { setPage(1) }, [search, statusFilter, perPage])

  const clientName = (id) => clients.find((c) => c.id === id)?.name || '—'
  const totals = calcTotals(form)

  const openCreate = () => { setForm({ clientId: '', items: [], discount: 0, freight: 0, taxRate: 10, status: 'pendente', payment: 'Pix' }); setModalOpen(true) }

  const addItem = () => {
    const p = products.find((x) => x.id === pickedProduct)
    if (!p) return
    if (form.items.some((it) => it.productId === p.id)) { toast.warning('Produto já adicionado.'); return }
    setForm({ ...form, items: [...form.items, { productId: p.id, name: p.name, price: p.price, qty: 1 }] })
    setPickedProduct('')
  }
  const updateItem = (id, patch) => setForm({ ...form, items: form.items.map((it) => (it.productId === id ? { ...it, ...patch } : it)) })
  const removeItem = (id) => setForm({ ...form, items: form.items.filter((it) => it.productId !== id) })

  const submit = async () => {
    if (!form.clientId) return toast.error('Selecione um cliente.')
    if (form.items.length === 0) return toast.error('Adicione ao menos um produto.')
    const payload = { ...form, ...totals, userId: user?.id || null, clientName: clientName(form.clientId) }
    try {
      await salesService.create(payload)
      await notificationsService.push({ type: 'sale', title: 'Nova venda criada', message: `Pedido de ${formatCurrency(totals.total)} registrado.` })
      toast.success('Venda registrada com sucesso.')
      setModalOpen(false); load()
    } catch (e) { toast.error('Erro ao registrar venda.') }
  }

  const changeStatus = async (sale, status) => {
    await salesService.update(sale.id, { status })
    toast.success(`Status atualizado: ${status}.`)
    load()
  }

  const confirmDelete = async () => {
    setDeleting(true)
    try { await salesService.remove(toDelete.id); toast.success('Venda excluída.'); setToDelete(null); load() }
    finally { setDeleting(false) }
  }

  const columns = [
    { key: 'number', header: 'Pedido', render: (s) => <span className="font-mono text-xs font-semibold text-emerald-600">{s.number}</span> },
    { key: 'client', header: 'Cliente', render: (s) => <span className="font-medium">{s.clientName || clientName(s.clientId)}</span> },
    { key: 'items', header: 'Itens', render: (s) => <span className="text-ink-400">{s.items?.length || 0}</span> },
    { key: 'total', header: 'Total', render: (s) => <span className="font-semibold">{formatCurrency(s.total)}</span> },
    { key: 'payment', header: 'Pagamento', render: (s) => <span className="text-xs text-ink-400">{s.payment}</span> },
    { key: 'status', header: 'Status', render: (s) => (
      <Select value={s.status} onChange={(e) => changeStatus(s, e.target.value)} className="w-32 py-1 text-xs" disabled={!can('vendas', 'edit')}>
        {statusOptions.map((st) => <option key={st} value={st}>{st}</option>)}
      </Select>
    )},
    { key: 'createdAt', header: 'Data', render: (s) => <span className="text-xs text-ink-400">{formatDateTime(s.createdAt)}</span> },
    { key: 'actions', header: '', align: 'right', render: (s) => (
      <div className="flex justify-end gap-1">
        <button onClick={() => setViewing(s)} className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 hover:text-blue-600 dark:hover:bg-ink-800"><Eye className="h-4 w-4" /></button>
        {can('vendas', 'delete') && <button onClick={() => setToDelete(s)} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>}
      </div>
    )},
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="Vendas" subtitle={`${filtered.length} pedido(s)`} icon={ShoppingCart}
        actions={can('vendas', 'create') && <Button onClick={openCreate}><Plus className="h-4 w-4" /> Nova venda</Button>} />

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 dark:border-ink-800 sm:flex-row sm:items-center">
          <Input icon={Search} placeholder="Buscar por nº do pedido ou cliente…" value={search} onChange={(e) => setSearch(e.target.value)} containerClassName="sm:max-w-xs" />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} placeholder="Todos os status" className="w-auto">
            {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
        <DataTable columns={columns} rows={paged.data} loading={loading} emptyTitle="Nenhuma venda encontrada" />
        <Pagination page={paged.current} totalPages={paged.totalPages} perPage={perPage} total={paged.total} onPageChange={setPage} onPerPageChange={setPerPage} />
      </Card>

      {/* Modal de criação */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nova venda" size="xl"
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button><Button onClick={submit}>Registrar venda · {formatCurrency(totals.total)}</Button></>}>
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select label="Cliente *" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
              <option value="">Selecione…</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Select label="Forma de pagamento" value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })}>
              {payments.map((p) => <option key={p} value={p}>{p}</option>)}
            </Select>
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </div>

          <div>
            <label className="labelBase">Adicionar produto</label>
            <div className="flex gap-2">
              <Select value={pickedProduct} onChange={(e) => setPickedProduct(e.target.value)} placeholder="Escolha um produto…" className="flex-1">
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.price)} (estoque: {p.stock})</option>)}
              </Select>
              <Button type="button" onClick={addItem}><Plus className="h-4 w-4" /> Add</Button>
            </div>
          </div>

          <div className="rounded-xl border border-ink-100 dark:border-ink-800">
            {form.items.length === 0 ? (
              <EmptyState icon={Package} title="Nenhum item adicionado" description="Selecione um produto acima para incluir no pedido." />
            ) : (
              <div className="divide-y divide-ink-50 dark:divide-ink-800">
                {form.items.map((it) => (
                  <div key={it.productId} className="flex items-center gap-3 p-3">
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink-800 dark:text-ink-100">{it.name}</p><p className="text-xs text-ink-400">{formatCurrency(it.price)} / un.</p></div>
                    <input type="number" min="1" value={it.qty} onChange={(e) => updateItem(it.productId, { qty: Number(e.target.value) })} className="w-16 rounded-lg border border-ink-200 px-2 py-1 text-sm dark:border-ink-700 dark:bg-ink-900" />
                    <span className="w-24 text-right text-sm font-semibold">{formatCurrency(it.price * it.qty)}</span>
                    <button onClick={() => removeItem(it.productId)} className="rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><X className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Desconto (R$)" type="number" step="0.01" value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} />
              <Input label="Frete (R$)" type="number" step="0.01" value={form.freight} onChange={(e) => setForm({ ...form, freight: Number(e.target.value) })} />
              <Input label="Impostos (%)" type="number" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} />
            </div>
            <div className="rounded-xl bg-ink-50 p-4 dark:bg-ink-900">
              <Row label="Subtotal" value={formatCurrency(totals.subtotal)} />
              <Row label="Desconto" value={`- ${formatCurrency(totals.discount)}`} />
              <Row label="Frete" value={formatCurrency(totals.freight)} />
              <Row label="Impostos" value={formatCurrency(totals.tax)} />
              <div className="mt-2 flex items-center justify-between border-t border-ink-200 pt-2 dark:border-ink-700">
                <span className="text-sm font-semibold">Total</span>
                <span className="text-xl font-bold text-emerald-600">{formatCurrency(totals.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Visualização */}
      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.number} size="md"
        description={viewing ? `Cliente: ${viewing.clientName || clientName(viewing.clientId)}` : ''}>
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge tone={statusTone[viewing.status]}>{viewing.status}</Badge>
              <span className="text-xs text-ink-400">{formatDateTime(viewing.createdAt)}</span>
            </div>
            <div className="rounded-xl border border-ink-100 dark:border-ink-800">
              {viewing.items?.map((it) => (
                <div key={it.productId} className="flex items-center justify-between border-b border-ink-50 p-3 last:border-0 dark:border-ink-800">
                  <div><p className="text-sm font-medium">{it.name}</p><p className="text-xs text-ink-400">{it.qty} × {formatCurrency(it.price)}</p></div>
                  <span className="text-sm font-semibold">{formatCurrency(it.qty * it.price)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1 text-sm">
              <Row label="Subtotal" value={formatCurrency(viewing.subtotal)} />
              <Row label="Desconto" value={`- ${formatCurrency(viewing.discount)}`} />
              <Row label="Frete" value={formatCurrency(viewing.freight)} />
              <Row label="Impostos" value={formatCurrency(viewing.tax)} />
              <div className="flex items-center justify-between border-t border-ink-200 pt-2 dark:border-ink-700"><span className="font-semibold">Total</span><span className="text-lg font-bold text-emerald-600">{formatCurrency(viewing.total)}</span></div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={confirmDelete} loading={deleting}
        message={`Excluir a venda ${toDelete?.number}? Esta ação não pode ser desfeita.`} />
    </div>
  )
}

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between py-0.5 text-sm">
    <span className="text-ink-400">{label}</span>
    <span className="font-medium text-ink-700 dark:text-ink-200">{value}</span>
  </div>
)