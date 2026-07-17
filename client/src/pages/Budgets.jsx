import { useEffect, useMemo, useState } from 'react'
import {
  FileText, Plus, Search, Trash2, Eye, X, Package, Copy, RefreshCw,
  FileDown, Share2, CheckCircle2,
} from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import { Card, Button, Input, Select, Badge, DataTable, Pagination, Modal, ConfirmDialog, EmptyState, Dropdown, DropdownItem } from '../components/ui/index.js'
import { budgetsService, budgetStatus } from '../services/budgets.js'
import { salesService, calcTotals } from '../services/sales.js'
import { clientsService, productsService } from '../services/modules.js'
import { useToast } from '../context/ToastContext.jsx'
import { useCan } from '../hooks/useCan.js'
import { notificationsService } from '../services/notifications.js'
import { paginate, formatCurrency, formatDate } from '../utils/format.js'
import { exportPDF } from '../utils/export.js'

const statusTone = { rascunho: 'slate', enviado: 'blue', aprovado: 'emerald', recusado: 'red', expirado: 'ink' }

export default function Budgets() {
  const toast = useToast()
  const { can } = useCan()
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
  const [converting, setConverting] = useState(null)

  const [form, setForm] = useState({ clientId: '', items: [], discount: 0, freight: 0, taxRate: 10, status: 'rascunho', validUntil: '' })
  const [pickedProduct, setPickedProduct] = useState('')

  const load = async () => {
    setLoading(true)
    const [b, c, p] = await Promise.all([budgetsService.list(), clientsService.list(), productsService.list()])
    setRows(b); setClients(c); setProducts(p); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    let r = [...rows]
    if (statusFilter) r = r.filter((b) => b.status === statusFilter)
    if (search) { const q = search.toLowerCase(); r = r.filter((b) => b.number.toLowerCase().includes(q)) }
    return r
  }, [rows, statusFilter, search])
  const paged = paginate(filtered, { page, perPage })
  useEffect(() => { setPage(1) }, [search, statusFilter, perPage])

  const clientName = (id) => clients.find((c) => c.id === id)?.name || '—'
  const totals = calcTotals(form)

  const openCreate = () => {
    const valid = new Date(); valid.setDate(valid.getDate() + 15)
    setForm({ clientId: '', items: [], discount: 0, freight: 0, taxRate: 10, status: 'rascunho', validUntil: valid.toISOString().slice(0, 10) })
    setModalOpen(true)
  }

  const addItem = () => {
    const p = products.find((x) => x.id === pickedProduct)
    if (!p) return
    if (form.items.some((it) => it.productId === p.id)) return toast.warning('Produto já adicionado.')
    setForm({ ...form, items: [...form.items, { productId: p.id, name: p.name, price: p.price, qty: 1 }] })
    setPickedProduct('')
  }
  const updateItem = (id, patch) => setForm({ ...form, items: form.items.map((it) => (it.productId === id ? { ...it, ...patch } : it)) })
  const removeItem = (id) => setForm({ ...form, items: form.items.filter((it) => it.productId !== id) })

  const submit = async () => {
    if (!form.clientId) return toast.error('Selecione um cliente.')
    if (form.items.length === 0) return toast.error('Adicione ao menos um produto.')
    try {
      await budgetsService.create({ ...form, ...totals, clientName: clientName(form.clientId) })
      toast.success('Orçamento criado.')
      setModalOpen(false); load()
    } catch { toast.error('Erro ao criar orçamento.') }
  }

  const duplicate = async (b) => { await budgetsService.duplicate(b.id); toast.success('Orçamento duplicado.'); load() }
  const remove = async () => { setDeleting(true); try { await budgetsService.remove(toDelete.id); toast.success('Orçamento excluído.'); setToDelete(null); load() } finally { setDeleting(false) } }

  const convert = async (b) => {
    setConverting(b.id)
    try {
      await budgetsService.convertToSale(b.id)
      await notificationsService.push({ type: 'sale', title: 'Orçamento convertido em venda', message: `${b.number} virou pedido.` })
      toast.success('Orçamento convertido em venda com sucesso!')
      load()
    } catch { toast.error('Erro ao converter.') }
    finally { setConverting(null) }
  }

  const generatePDF = (b) => {
    exportPDF({
      title: `Orçamento ${b.number}`,
      subtitle: `Cliente: ${b.clientName || clientName(b.clientId)} · Válido até ${formatDate(b.validUntil)}`,
      columns: [
        { label: 'Produto', value: (it) => it.name },
        { label: 'Qtd', value: (it) => it.qty },
        { label: 'Preço unit.', value: (it) => formatCurrency(it.price) },
        { label: 'Total', value: (it) => formatCurrency(it.qty * it.price) },
      ],
      rows: b.items || [],
      meta: `Total: ${formatCurrency(b.total)}`,
    })
  }

  const share = async (b) => {
    const url = `${location.origin}/app/orcamentos`
    const text = `Orçamento ${b.number} — ${b.clientName || clientName(b.clientId)} — Total: ${formatCurrency(b.total)}`
    if (navigator.share) {
      try { await navigator.share({ title: `Orçamento ${b.number}`, text, url }) } catch {}
    } else {
      await navigator.clipboard.writeText(`${text}\n${url}`)
      toast.success('Link do orçamento copiado!')
    }
  }

  const columns = [
    { key: 'number', header: 'Orçamento', render: (b) => <span className="font-mono text-xs font-semibold text-emerald-600">{b.number}</span> },
    { key: 'client', header: 'Cliente', render: (b) => <span className="font-medium">{b.clientName || clientName(b.clientId)}</span> },
    { key: 'items', header: 'Itens', render: (b) => <span className="text-ink-400">{b.items?.length || 0}</span> },
    { key: 'total', header: 'Total', render: (b) => <span className="font-semibold">{formatCurrency(b.total)}</span> },
    { key: 'validUntil', header: 'Válido até', render: (b) => <span className="text-xs text-ink-400">{formatDate(b.validUntil)}</span> },
    { key: 'status', header: 'Status', render: (b) => <Badge tone={statusTone[b.status]}>{budgetStatus[b.status]?.label || b.status}</Badge> },
    { key: 'actions', header: '', align: 'right', render: (b) => (
      <div className="flex justify-end gap-1">
        <button onClick={() => setViewing(b)} className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 hover:text-blue-600 dark:hover:bg-ink-800"><Eye className="h-4 w-4" /></button>
        <Dropdown align="right" trigger={<button className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800"><RefreshCw className="h-4 w-4" /></button>}>
          <DropdownItem icon={Copy} onClick={() => duplicate(b)}>Duplicar</DropdownItem>
          <DropdownItem icon={FileDown} onClick={() => generatePDF(b)}>Gerar PDF</DropdownItem>
          <DropdownItem icon={Share2} onClick={() => share(b)}>Compartilhar</DropdownItem>
          {b.status !== 'aprovado' && <DropdownItem icon={CheckCircle2} onClick={() => convert(b)}>Converter em venda</DropdownItem>}
        </Dropdown>
        {can('orcamentos', 'delete') && <button onClick={() => setToDelete(b)} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>}
      </div>
    )},
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="Orçamentos" subtitle={`${filtered.length} orçamento(s)`} icon={FileText}
        actions={can('orcamentos', 'create') && <Button onClick={openCreate}><Plus className="h-4 w-4" /> Novo orçamento</Button>} />

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 dark:border-ink-800 sm:flex-row sm:items-center">
          <Input icon={Search} placeholder="Buscar por nº do orçamento…" value={search} onChange={(e) => setSearch(e.target.value)} containerClassName="sm:max-w-xs" />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} placeholder="Todos os status" className="w-auto">
            {Object.entries(budgetStatus).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </Select>
        </div>
        <DataTable columns={columns} rows={paged.data} loading={loading} emptyTitle="Nenhum orçamento encontrado" />
        <Pagination page={paged.current} totalPages={paged.totalPages} perPage={perPage} total={paged.total} onPageChange={setPage} onPerPageChange={setPerPage} />
      </Card>

      {/* Criação */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Novo orçamento" size="xl"
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button><Button onClick={submit}>Criar orçamento · {formatCurrency(totals.total)}</Button></>}>
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select label="Cliente *" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
              <option value="">Selecione…</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {Object.entries(budgetStatus).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </Select>
            <Input label="Válido até" type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
          </div>
          <div>
            <label className="labelBase">Adicionar produto</label>
            <div className="flex gap-2">
              <Select value={pickedProduct} onChange={(e) => setPickedProduct(e.target.value)} placeholder="Escolha um produto…" className="flex-1">
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.price)}</option>)}
              </Select>
              <Button onClick={addItem}><Plus className="h-4 w-4" /> Add</Button>
            </div>
          </div>
          <div className="rounded-xl border border-ink-100 dark:border-ink-800">
            {form.items.length === 0 ? <EmptyState icon={Package} title="Nenhum item" description="Adicione produtos ao orçamento." /> : (
              <div className="divide-y divide-ink-50 dark:divide-ink-800">
                {form.items.map((it) => (
                  <div key={it.productId} className="flex items-center gap-3 p-3">
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{it.name}</p><p className="text-xs text-ink-400">{formatCurrency(it.price)} / un.</p></div>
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
              <div className="mt-2 flex items-center justify-between border-t border-ink-200 pt-2 dark:border-ink-700"><span className="text-sm font-semibold">Total</span><span className="text-xl font-bold text-emerald-600">{formatCurrency(totals.total)}</span></div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Visualização */}
      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.number} size="md"
        footer={viewing && <><Button variant="outline" onClick={() => generatePDF(viewing)}><FileDown className="h-4 w-4" /> PDF</Button><Button variant="outline" onClick={() => share(viewing)}><Share2 className="h-4 w-4" /> Compartilhar</Button>{viewing.status !== 'aprovado' && <Button onClick={() => { convert(viewing); setViewing(null) }} loading={converting === viewing?.id}><CheckCircle2 className="h-4 w-4" /> Converter em venda</Button>}</>}>
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-center gap-2"><Badge tone={statusTone[viewing.status]}>{budgetStatus[viewing.status]?.label}</Badge><span className="text-xs text-ink-400">Válido até {formatDate(viewing.validUntil)}</span></div>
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

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={deleting}
        message={`Excluir o orçamento ${toDelete?.number}?`} />
    </div>
  )
}

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between py-0.5 text-sm">
    <span className="text-ink-400">{label}</span>
    <span className="font-medium text-ink-700 dark:text-ink-200">{value}</span>
  </div>
)