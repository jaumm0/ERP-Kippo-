import { useEffect, useMemo, useState } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Wallet, Plus, Search, Pencil, Trash2, TrendingUp, TrendingDown,
  ArrowDownCircle, ArrowUpCircle, Check, X,
} from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatCard from '../components/StatCard.jsx'
import ChartCard from '../components/ChartCard.jsx'
import { Card, Button, Input, Select, Badge, DataTable, Pagination, Modal, ConfirmDialog, EmptyState } from '../components/ui/index.js'
import { financeService } from '../services/finance.js'
import { financeCategoriesService } from '../services/modules.js'
import { useToast } from '../context/ToastContext.jsx'
import { useCan } from '../hooks/useCan.js'
import { useTheme } from '../context/ThemeContext.jsx'
import { paginate, formatCurrency, formatDate } from '../utils/format.js'
import { chartGridColor, chartTickColor } from '../utils/charts.js'
import '../utils/charts.js'

const types = { receita: { label: 'Receita', tone: 'emerald', icon: TrendingUp }, despesa: { label: 'Despesa', tone: 'red', icon: TrendingDown } }
const statusTone = { pago: 'emerald', pendente: 'amber', atrasado: 'red' }
const emptyEntry = { type: 'despesa', categoryId: '', amount: 0, description: '', dueDate: new Date().toISOString().slice(0, 10), status: 'pendente' }

export default function Finance() {
  const toast = useToast()
  const { can } = useCan()
  const { isDark } = useTheme()
  const [entries, setEntries] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState(emptyEntry)

  const load = async () => {
    setLoading(true)
    const [e, c] = await Promise.all([financeService.list(), financeCategoriesService.list()])
    setEntries(e); setCategories(c); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const summary = financeService.summary()
  const catName = (id) => categories.find((c) => c.id === id)?.name || '—'

  const filtered = useMemo(() => {
    let r = [...entries]
    if (tab === 'receita') r = r.filter((e) => e.type === 'receita')
    if (tab === 'despesa') r = r.filter((e) => e.type === 'despesa')
    if (tab === 'pagar') r = r.filter((e) => e.type === 'despesa' && e.status === 'pendente')
    if (tab === 'receber') r = r.filter((e) => e.type === 'receita' && e.status === 'pendente')
    if (search) { const q = search.toLowerCase(); r = r.filter((e) => e.description.toLowerCase().includes(q) || catName(e.categoryId).toLowerCase().includes(q)) }
    if (from) r = r.filter((e) => new Date(e.dueDate) >= new Date(from))
    if (to) r = r.filter((e) => new Date(e.dueDate) <= new Date(to))
    return r
  }, [entries, tab, search, from, to, categories])
  const paged = paginate(filtered, { page, perPage })
  useEffect(() => { setPage(1) }, [tab, search, from, to, perPage])

  const openCreate = (type = 'despesa') => { setEditing(null); setForm({ ...emptyEntry, type }); setModalOpen(true) }
  const openEdit = (e) => { setEditing(e); setForm(e); setModalOpen(true) }

  const submit = async () => {
    if (!form.categoryId) return toast.error('Selecione uma categoria.')
    const payload = { ...form, amount: Number(form.amount) || 0 }
    try {
      if (editing) { await financeService.update(editing.id, payload); toast.success('Lançamento atualizado.') }
      else { await financeService.create(payload); toast.success('Lançamento criado.') }
      setModalOpen(false); load()
    } catch { toast.error('Erro ao salvar.') }
  }

  const togglePaid = async (e) => {
    await financeService.update(e.id, { status: e.status === 'pago' ? 'pendente' : 'pago' })
    toast.success(e.status === 'pago' ? 'Marcado como pendente.' : 'Marcado como pago.')
    load()
  }

  const remove = async () => { setDeleting(true); try { await financeService.remove(toDelete.id); toast.success('Lançamento excluído.'); setToDelete(null); load() } finally { setDeleting(false) } }

  // Gráfico por categoria (últimos 6 meses Receita x Despesa)
  const chartData = useMemo(() => {
    const months = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push(d) }
    const inMonth = (e, m) => { const ed = new Date(e.dueDate); return ed.getMonth() === m.getMonth() && ed.getFullYear() === m.getFullYear() && e.status === 'pago' }
    return {
      labels: months.map((m) => m.toLocaleDateString('pt-BR', { month: 'short' })),
      datasets: [
        { label: 'Receita', data: months.map((m) => entries.filter((e) => e.type === 'receita' && inMonth(e, m)).reduce((s, e) => s + Number(e.amount), 0)), backgroundColor: '#059669', borderRadius: 6, barThickness: 18 },
        { label: 'Despesa', data: months.map((m) => entries.filter((e) => e.type === 'despesa' && inMonth(e, m)).reduce((s, e) => s + Number(e.amount), 0)), backgroundColor: isDark ? '#475569' : '#cbd5e1', borderRadius: 6, barThickness: 18 },
      ],
    }
  }, [entries, isDark])

  const columns = [
    { key: 'description', header: 'Descrição', render: (e) => (
      <div className="flex items-center gap-3">
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${e.type === 'receita' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' : 'bg-red-50 text-red-600 dark:bg-red-500/10'}`}>
          {e.type === 'receita' ? <ArrowUpCircle className="h-4 w-4" /> : <ArrowDownCircle className="h-4 w-4" />}
        </span>
        <div><p className="font-medium text-ink-800 dark:text-ink-100">{e.description}</p><p className="text-xs text-ink-400">{catName(e.categoryId)}</p></div>
      </div>
    )},
    { key: 'type', header: 'Tipo', render: (e) => <Badge tone={types[e.type].tone}>{types[e.type].label}</Badge> },
    { key: 'dueDate', header: 'Vencimento', render: (e) => <span className="text-xs text-ink-400">{formatDate(e.dueDate)}</span> },
    { key: 'amount', header: 'Valor', render: (e) => <span className={`font-semibold ${e.type === 'receita' ? 'text-emerald-600' : 'text-red-600'}`}>{e.type === 'receita' ? '+' : '-'} {formatCurrency(e.amount)}</span> },
    { key: 'status', header: 'Status', render: (e) => <Badge tone={statusTone[e.status]}>{e.status}</Badge> },
    { key: 'actions', header: '', align: 'right', render: (e) => (
      <div className="flex justify-end gap-1">
        <button onClick={() => togglePaid(e)} title={e.status === 'pago' ? 'Desfazer' : 'Marcar pago'} className="rounded-lg p-2 text-ink-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/10"><Check className="h-4 w-4" /></button>
        {can('financeiro', 'edit') && <button onClick={() => openEdit(e)} className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 hover:text-emerald-600 dark:hover:bg-ink-800"><Pencil className="h-4 w-4" /></button>}
        {can('financeiro', 'delete') && <button onClick={() => setToDelete(e)} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>}
      </div>
    )},
  ]

  const tabs = [
    { key: 'all', label: 'Tudo' },
    { key: 'receita', label: 'Receitas' },
    { key: 'despesa', label: 'Despesas' },
    { key: 'pagar', label: 'Contas a pagar' },
    { key: 'receber', label: 'Contas a receber' },
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="Financeiro" subtitle="Fluxo de caixa e gestão de contas" icon={Wallet}
        actions={
          <>
            <Button variant="outline" onClick={() => openCreate('receita')}><TrendingUp className="h-4 w-4" /> Receita</Button>
            {can('financeiro', 'create') && <Button onClick={() => openCreate('despesa')}><Plus className="h-4 w-4" /> Despesa</Button>}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} icon={Wallet} label="Saldo atual" value={formatCurrency(summary.saldo)} tone={summary.saldo >= 0 ? 'emerald' : 'red'} />
        <StatCard index={1} icon={TrendingUp} label="Receitas (pagas)" value={formatCurrency(summary.receitas)} tone="emerald" />
        <StatCard index={2} icon={TrendingDown} label="Despesas (pagas)" value={formatCurrency(summary.despesas)} tone="red" />
        <StatCard index={3} icon={ArrowUpCircle} label="A receber" value={formatCurrency(summary.aReceber)} tone="blue" />
      </div>

      <ChartCard title="Receita vs Despesa" subtitle="Últimos 6 meses (pagos)" icon={Wallet}>
        <div className="h-64">
          <Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, position: 'top', align: 'end', labels: { color: chartTickColor(isDark), usePointStyle: true, pointStyle: 'circle', boxWidth: 8 } } }, scales: { x: { grid: { display: false }, ticks: { color: chartTickColor(isDark) } }, y: { grid: { color: chartGridColor(isDark) }, ticks: { color: chartTickColor(isDark), callback: (v) => 'R$ ' + (v / 1000).toFixed(0) + 'k' } } } }} />
        </div>
      </ChartCard>

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 dark:border-ink-800 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${tab === t.key ? 'bg-emerald-600 text-white' : 'text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800'}`}>{t.label}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input icon={Search} placeholder="Buscar…" value={search} onChange={(e) => setSearch(e.target.value)} containerClassName="w-40" />
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-auto" />
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-auto" />
            {(from || to || search) && <Button variant="ghost" size="sm" onClick={() => { setFrom(''); setTo(''); setSearch('') }}><X className="h-4 w-4" /></Button>}
          </div>
        </div>
        <DataTable columns={columns} rows={paged.data} loading={loading} emptyTitle="Nenhum lançamento" />
        <Pagination page={paged.current} totalPages={paged.totalPages} perPage={perPage} total={paged.total} onPageChange={setPage} onPerPageChange={setPerPage} />
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar lançamento' : 'Novo lançamento'} size="md"
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button><Button onClick={submit}>{editing ? 'Salvar' : 'Criar'}</Button></>}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Tipo" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, categoryId: '' })}>
            <option value="receita">Receita</option><option value="despesa">Despesa</option>
          </Select>
          <Select label="Categoria" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            <option value="">Selecione…</option>
            {categories.filter((c) => c.type === form.type).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Descrição" className="sm:col-span-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Valor (R$)" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <Input label="Vencimento" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="pendente">Pendente</option><option value="pago">Pago</option>
          </Select>
        </div>
      </Modal>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={deleting}
        message={`Excluir o lançamento "${toDelete?.description}"?`} />
    </div>
  )
}