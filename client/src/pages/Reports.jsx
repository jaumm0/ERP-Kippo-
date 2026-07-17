import { useMemo, useState } from 'react'
import { BarChart3, FileSpreadsheet, FileText, Calendar, Users, Package, ShoppingCart, Wallet } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatCard from '../components/StatCard.jsx'
import { Card, Button, Select, Input, Badge } from '../components/ui/index.js'
import { useToast } from '../context/ToastContext.jsx'
import { db } from '../services/db.js'
import { formatCurrency, formatDate } from '../utils/format.js'
import { exportCSV, exportExcel, exportPDF } from '../utils/export.js'

const sources = {
  clientes: { label: 'Clientes', icon: Users, columns: [
    { label: 'Nome', value: (c) => c.name }, { label: 'Documento', value: (c) => c.doc },
    { label: 'Cidade', value: (c) => `${c.city}/${c.state}` }, { label: 'E-mail', value: (c) => c.email },
    { label: 'Cadastro', value: (c) => formatDate(c.createdAt) },
  ]},
  produtos: { label: 'Produtos', icon: Package, columns: [
    { label: 'Nome', value: (p) => p.name }, { label: 'SKU', value: (p) => p.sku },
    { label: 'Categoria', value: (p) => p.category }, { label: 'Preço', value: (p) => formatCurrency(p.price) },
    { label: 'Estoque', value: (p) => p.stock }, { label: 'Mínimo', value: (p) => p.minStock },
  ]},
  vendas: { label: 'Vendas', icon: ShoppingCart, columns: [
    { label: 'Pedido', value: (s) => s.number }, { label: 'Cliente', value: (s) => s.clientName || '' },
    { label: 'Total', value: (s) => formatCurrency(s.total) }, { label: 'Status', value: (s) => s.status },
    { label: 'Data', value: (s) => formatDate(s.createdAt) },
  ]},
  financeiro: { label: 'Financeiro', icon: Wallet, columns: [
    { label: 'Descrição', value: (f) => f.description }, { label: 'Tipo', value: (f) => f.type },
    { label: 'Valor', value: (f) => formatCurrency(f.amount) }, { label: 'Status', value: (f) => f.status },
    { label: 'Vencimento', value: (f) => formatDate(f.dueDate) },
  ]},
}

export default function Reports() {
  const toast = useToast()
  const [source, setSource] = useState('vendas')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const cfg = sources[source]
  const rows = useMemo(() => {
    let data = db.get(source === 'financeiro' ? 'finance' : source)
    if (from) data = data.filter((r) => new Date(r.createdAt || r.dueDate) >= new Date(from))
    if (to) data = data.filter((r) => new Date(r.createdAt || r.dueDate) <= new Date(to))
    return data
  }, [source, from, to])

  const total = useMemo(() => {
    if (source === 'vendas') return rows.reduce((s, r) => s + Number(r.total), 0)
    if (source === 'financeiro') return rows.reduce((s, r) => s + (r.type === 'receita' ? Number(r.amount) : -Number(r.amount)), 0)
    return null
  }, [rows, source])

  const exp = (kind) => {
    if (rows.length === 0) return toast.warning('Nenhum registro no período selecionado.')
    const filename = `relatorio-${source}.${kind === 'csv' ? 'csv' : kind === 'excel' ? 'xls' : 'pdf'}`
    if (kind === 'csv') exportCSV(rows, cfg.columns, filename)
    else if (kind === 'excel') exportExcel(rows, cfg.columns, filename)
    else exportPDF({ title: `Relatório de ${cfg.label}`, subtitle: `Período: ${from || 'início'} a ${to || 'hoje'}`, columns: cfg.columns, rows })
    toast.success(`Relatório ${cfg.label} exportado.`)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Relatórios" subtitle="Gere relatórios em PDF, Excel e CSV" icon={BarChart3} />

      <Card className="p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Select label="Tipo de relatório" value={source} onChange={(e) => setSource(e.target.value)}>
            {Object.entries(sources).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </Select>
          <Input label="De" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input label="Até" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <div className="flex items-end gap-2">
            <Button variant="outline" onClick={() => exp('excel')}><FileSpreadsheet className="h-4 w-4" /> Excel</Button>
            <Button variant="outline" onClick={() => exp('pdf')}><FileText className="h-4 w-4" /> PDF</Button>
            <Button variant="outline" onClick={() => exp('csv')}><FileSpreadsheet className="h-4 w-4" /> CSV</Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard index={0} icon={cfg.icon} label="Registros" value={rows.length} tone="emerald" />
        {total != null && <StatCard index={1} icon={Wallet} label={source === 'vendas' ? 'Total vendido' : 'Resultado'} value={formatCurrency(total)} tone={total >= 0 ? 'emerald' : 'red'} />}
        <StatCard index={2} icon={Calendar} label="Período" value={from || to ? `${from || '—'} → ${to || '—'}` : 'Todos os dados'} tone="slate" />
      </div>

      <Card>
        <div className="border-b border-ink-100 p-4 dark:border-ink-800">
          <h3 className="text-sm font-semibold text-ink-800 dark:text-ink-100">Prévia — {cfg.label}</h3>
          <p className="text-xs text-ink-400">{rows.length} registro(s)</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-ink-100 dark:border-ink-800">
              {cfg.columns.map((c) => <th key={c.label} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">{c.label}</th>)}
            </tr></thead>
            <tbody>
              {rows.slice(0, 8).map((r, i) => (
                <tr key={i} className="border-b border-ink-50 dark:border-ink-800/60">
                  {cfg.columns.map((c) => <td key={c.label} className="px-4 py-2.5 text-ink-700 dark:text-ink-200">{c.value(r)}</td>)}
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={cfg.columns.length} className="px-4 py-10 text-center text-sm text-ink-400">Nenhum registro no período.</td></tr>}
            </tbody>
          </table>
        </div>
        {rows.length > 8 && <div className="p-3 text-center text-xs text-ink-400">+ {rows.length - 8} registros — exporte para ver todos.</div>}
      </Card>
    </div>
  )
}