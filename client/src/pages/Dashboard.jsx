import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  Users, Package, ShoppingCart, TrendingUp, Wallet, AlertTriangle,
  FileText, ArrowUpRight, Boxes,
} from 'lucide-react'
import StatCard from '../components/StatCard.jsx'
import ChartCard from '../components/ChartCard.jsx'
import { Card, CardHeader, Button, Badge, Avatar, Skeleton, CardSkeleton } from '../components/ui/index.js'
import { dashboardService } from '../services/dashboard.js'
import { useTheme } from '../context/ThemeContext.jsx'
import { formatCurrency, formatRelative } from '../utils/format.js'
import { chartGridColor, chartTickColor } from '../utils/charts.js'
import '../utils/charts.js'

const statusTone = { pago: 'emerald', pendente: 'amber', cancelado: 'red', emitido: 'blue' }

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const { isDark } = useTheme()
  const navigate = useNavigate()

  useEffect(() => {
    dashboardService.stats().then((s) => {
      setStats(s)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
        </div>
      </div>
    )
  }

  const lineData = {
    labels: stats.salesSeries.map((s) => s.label),
    datasets: [
      {
        label: 'Vendas',
        data: stats.salesSeries.map((s) => s.value),
        borderColor: '#059669',
        backgroundColor: (ctx) => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 260)
          g.addColorStop(0, 'rgba(5,150,105,0.25)')
          g.addColorStop(1, 'rgba(5,150,105,0)')
          return g
        },
        fill: true,
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: '#059669',
      },
    ],
  }

  const barData = {
    labels: stats.financeSeries.map((s) => s.label),
    datasets: [
      { label: 'Receita', data: stats.financeSeries.map((s) => s.receita), backgroundColor: '#059669', borderRadius: 6, barThickness: 18 },
      { label: 'Despesa', data: stats.financeSeries.map((s) => s.despesa), backgroundColor: isDark ? '#475569' : '#cbd5e1', borderRadius: 6, barThickness: 18 },
    ],
  }

  const lowStockData = {
    labels: stats.lowStock.slice(0, 5).map((p) => p.name),
    datasets: [
      {
        data: stats.lowStock.slice(0, 5).map((p) => p.stock),
        backgroundColor: ['#f59e0b', '#ef4444', '#0ea5e9', '#14b8a6', '#64748b'],
        borderWidth: 0,
      },
    ],
  }

  const baseOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: chartTickColor(isDark) } },
      y: { grid: { color: chartGridColor(isDark) }, ticks: { color: chartTickColor(isDark), callback: (v) => 'R$ ' + (v / 1000).toFixed(0) + 'k' } },
    },
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50">Dashboard</h1>
        <p className="text-sm text-ink-400">Visão geral do seu negócio em tempo real.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} icon={Users} label="Total de clientes" value={stats.totalClients} trend={12} tone="blue" />
        <StatCard index={1} icon={Package} label="Total de produtos" value={stats.totalProducts} tone="teal" />
        <StatCard index={2} icon={ShoppingCart} label="Vendas do mês" value={stats.salesMonth} trend={8} tone="emerald" />
        <StatCard index={3} icon={TrendingUp} label="Receita do mês" value={formatCurrency(stats.revenue)} trend={15} tone="emerald" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={4} icon={Wallet} label="Despesas do mês" value={formatCurrency(stats.expenses)} trend={-4} tone="red" />
        <StatCard index={5} icon={TrendingUp} label="Lucro do mês" value={formatCurrency(stats.profit)} trend={22} tone="emerald" />
        <StatCard index={6} icon={ShoppingCart} label="Pedidos em andamento" value={stats.pendingOrders} tone="amber" />
        <StatCard index={7} icon={FileText} label="Orçamentos pendentes" value={stats.pendingBudgets} tone="slate" />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Vendas dos últimos 6 meses" subtitle="Evolução da receita" icon={TrendingUp} className="lg:col-span-2">
          <div className="h-64"><Line data={lineData} options={baseOpts} /></div>
        </ChartCard>
        <ChartCard title="Estoque baixo" subtitle="Produtos abaixo do mínimo" icon={AlertTriangle}>
          {stats.lowStock.length ? (
            <div className="h-64"><Doughnut data={lowStockData} options={{ plugins: { legend: { position: 'bottom', labels: { color: chartTickColor(isDark), padding: 12, font: { size: 11 } } } }, cutout: '62%' }} /></div>
          ) : (
            <div className="grid h-64 place-items-center text-sm text-ink-400">Tudo certo — sem alertas de estoque.</div>
          )}
        </ChartCard>
      </div>

      <ChartCard title="Receita vs Despesa" subtitle="Comparativo financeiro mensal" icon={Wallet}>
        <div className="h-64">
          <Bar data={barData} options={{ ...baseOpts, plugins: { legend: { display: true, position: 'top', align: 'end', labels: { color: chartTickColor(isDark), usePointStyle: true, pointStyle: 'circle', boxWidth: 8 } } } }} />
        </div>
      </ChartCard>

      {/* Listas */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Últimas vendas" icon={ShoppingCart} action={<Button variant="ghost" size="sm" onClick={() => navigate('/app/vendas')}>Ver todas</Button>} />
          <div className="divide-y divide-ink-50 dark:divide-ink-800">
            {stats.latestSales.map((s) => (
              <div key={s.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-semibold text-ink-800 dark:text-ink-100">{s.number}</p>
                  <p className="text-xs text-ink-400">{formatRelative(s.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-ink-800 dark:text-ink-100">{formatCurrency(s.total)}</span>
                  <Badge tone={statusTone[s.status]}>{s.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Novos clientes" icon={Users} action={<Button variant="ghost" size="sm" onClick={() => navigate('/app/clientes')}>Ver todos</Button>} />
          <div className="divide-y divide-ink-50 dark:divide-ink-800">
            {stats.latestClients.map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-5 py-3">
                <Avatar name={c.name} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-800 dark:text-ink-100">{c.name}</p>
                  <p className="truncate text-xs text-ink-400">{c.email}</p>
                </div>
                <span className="text-xs text-ink-400">{formatRelative(c.createdAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Alertas de estoque */}
      {stats.lowStock.length > 0 && (
        <Card>
          <CardHeader title="Alertas de estoque baixo" subtitle={`${stats.lowStock.length} produto(s) precisam reposição`} icon={Boxes} />
          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {stats.lowStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border border-amber-200/60 bg-amber-50/50 p-3 dark:border-amber-500/20 dark:bg-amber-500/5">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-500/10">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink-800 dark:text-ink-100">{p.name}</p>
                    <p className="text-xs text-ink-400">SKU {p.sku}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-amber-600">{p.stock} un.</p>
                  <p className="text-[10px] text-ink-400">mín. {p.minStock}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}