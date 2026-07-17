import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Package, Plus, Search, Download, Pencil, Trash2, FileSpreadsheet, FileText,
  Upload, AlertTriangle, History, Barcode, Image as ImageIcon,
} from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import { Card, Button, Input, Select, Badge, DataTable, Pagination, Modal, ConfirmDialog, Dropdown, DropdownItem, EmptyState } from '../components/ui/index.js'
import { productsService } from '../services/modules.js'
import { db } from '../services/db.js'
import { useToast } from '../context/ToastContext.jsx'
import { useCan } from '../hooks/useCan.js'
import { notificationsService } from '../services/notifications.js'
import { paginate, formatCurrency, formatDate } from '../utils/format.js'
import { exportCSV, exportExcel, exportPDF } from '../utils/export.js'

const emptyForm = { name: '', code: '', sku: '', category: '', supplier: '', cost: 0, price: 0, stock: 0, minStock: 0, barcode: '', description: '', photos: [] }

export default function Products() {
  const toast = useToast()
  const { can } = useCan()
  const fileRef = useRef()
  const [rows, setRows] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [stockFilter, setStockFilter] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [history, setHistory] = useState(null) // produto para histórico
  const [movements, setMovements] = useState([])

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({ defaultValues: emptyForm })
  const photos = watch('photos') || []

  const load = async () => {
    setLoading(true)
    const [data, cats] = await Promise.all([productsService.list(), Promise.resolve(db.get('categories'))])
    setRows(data)
    setCategories(cats)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    let r = [...rows]
    if (search) {
      const q = search.toLowerCase()
      r = r.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.barcode.includes(q))
    }
    if (catFilter) r = r.filter((p) => p.category === catFilter)
    if (stockFilter === 'low') r = r.filter((p) => Number(p.stock) <= Number(p.minStock))
    if (stockFilter === 'out') r = r.filter((p) => Number(p.stock) === 0)
    return r.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [rows, search, catFilter, stockFilter])

  const paged = paginate(filtered, { page, perPage })
  useEffect(() => { setPage(1) }, [search, catFilter, stockFilter, perPage])

  const openCreate = () => { setEditing(null); reset(emptyForm); setModalOpen(true) }
  const openEdit = (p) => { setEditing(p); reset({ ...p, photos: p.photos || [] }); setModalOpen(true) }

  const onSubmit = async (data) => {
    const payload = { ...data, cost: Number(data.cost) || 0, price: Number(data.price) || 0, stock: Number(data.stock) || 0, minStock: Number(data.minStock) || 0 }
    try {
      if (editing) {
        const diff = Number(payload.stock) - Number(editing.stock)
        await productsService.update(editing.id, payload)
        if (diff !== 0) recordMovement(editing.id, editing.name, diff, 'Ajuste manual')
        toast.success('Produto atualizado.')
      } else {
        const p = await productsService.create(payload)
        if (payload.stock > 0) recordMovement(p.id, p.name, payload.stock, 'Entrada inicial')
        await notificationsService.push({ type: 'stock', title: 'Novo produto cadastrado', message: `${p.name} adicionado com ${p.stock} un.` })
        toast.success('Produto cadastrado.')
      }
      setModalOpen(false)
      load()
    } catch (e) {
      toast.error('Erro ao salvar produto.')
    }
  }

  const recordMovement = (productId, name, qty, reason) => {
    const moves = db.get('movements') || []
    moves.unshift({ id: 'mv_' + Date.now(), productId, name, qty, reason, date: new Date().toISOString() })
    db.set('movements', moves.slice(0, 500))
  }

  const confirmDelete = async () => {
    setDeleting(true)
    try {
      await productsService.remove(toDelete.id)
      toast.success('Produto excluído.')
      setToDelete(null)
      load()
    } finally { setDeleting(false) }
  }

  const onPhoto = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4)
    Promise.all(files.map((f) => new Promise((res) => {
      const r = new FileReader()
      r.onload = () => res(r.result)
      r.readAsDataURL(f)
    }))).then((urls) => setValue('photos', [...photos, ...urls].slice(0, 4)))
  }

  const importCSV = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const r = new FileReader()
    r.onload = async () => {
      const lines = r.result.split(/\r?\n/).filter(Boolean)
      const header = lines[0].split(';').map((h) => h.trim().toLowerCase())
      let count = 0
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(';')
        const get = (k) => cols[header.indexOf(k)] || ''
        const name = get('nome') || get('name')
        if (!name) continue
        await productsService.create({
          name, code: get('codigo') || get('code'), sku: get('sku'), category: get('categoria') || 'Outros',
          supplier: get('fornecedor') || '', cost: Number(get('custo')) || 0, price: Number(get('preco')) || 0,
          stock: Number(get('estoque')) || 0, minStock: Number(get('minimo')) || 0, barcode: get('codigo_barras') || '',
          description: get('descricao') || '', photos: [],
        })
        count++
      }
      toast.success(`${count} produto(s) importado(s).`)
      load()
    }
    r.readAsText(file)
    e.target.value = ''
  }

  const openHistory = (p) => {
    setHistory(p)
    setMovements((db.get('movements') || []).filter((m) => m.productId === p.id))
  }

  const margin = (p) => (p.cost > 0 ? Math.round(((p.price - p.cost) / p.cost) * 100) : 0)

  const columns = [
    { key: 'name', header: 'Produto', render: (p) => (
      <div className="flex items-center gap-3">
        {p.photos?.[0] ? <img src={p.photos[0]} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink-100 text-ink-400 dark:bg-ink-800"><Package className="h-5 w-5" /></span>}
        <div><p className="font-semibold text-ink-800 dark:text-ink-100">{p.name}</p><p className="text-xs text-ink-400">{p.sku} · {p.category}</p></div>
      </div>
    )},
    { key: 'price', header: 'Preço', render: (p) => <span className="font-semibold">{formatCurrency(p.price)}</span> },
    { key: 'margin', header: 'Margem', render: (p) => <Badge tone={margin(p) >= 30 ? 'emerald' : margin(p) >= 10 ? 'amber' : 'red'}>{margin(p)}%</Badge> },
    { key: 'stock', header: 'Estoque', render: (p) => (
      <div className="flex items-center gap-2">
        <span className="font-semibold">{p.stock} un.</span>
        {Number(p.stock) <= Number(p.minStock) && <AlertTriangle className="h-4 w-4 text-amber-500" />}
      </div>
    )},
    { key: 'supplier', header: 'Fornecedor', render: (p) => <span className="text-xs text-ink-400">{p.supplier || '—'}</span> },
    { key: 'actions', header: '', align: 'right', render: (p) => (
      <div className="flex justify-end gap-1">
        <button onClick={() => openHistory(p)} title="Histórico" className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 hover:text-blue-600 dark:hover:bg-ink-800"><History className="h-4 w-4" /></button>
        {can('produtos', 'edit') && <button onClick={() => openEdit(p)} className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 hover:text-emerald-600 dark:hover:bg-ink-800"><Pencil className="h-4 w-4" /></button>}
        {can('produtos', 'delete') && <button onClick={() => setToDelete(p)} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>}
      </div>
    )},
  ]

  const exportColumns = [
    { label: 'Nome', value: (p) => p.name },
    { label: 'Código', value: (p) => p.code },
    { label: 'SKU', value: (p) => p.sku },
    { label: 'Categoria', value: (p) => p.category },
    { label: 'Fornecedor', value: (p) => p.supplier },
    { label: 'Custo', value: (p) => p.cost },
    { label: 'Preço', value: (p) => p.price },
    { label: 'Estoque', value: (p) => p.stock },
    { label: 'Mínimo', value: (p) => p.minStock },
    { label: 'Cód. barras', value: (p) => p.barcode },
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="Produtos" subtitle={`${filtered.length} produto(s)`} icon={Package}
        actions={
          <>
            <input type="file" accept=".csv" ref={fileRef} onChange={importCSV} className="hidden" />
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Importar</Button>
            <Dropdown align="right" trigger={<Button variant="outline" size="sm"><Download className="h-4 w-4" /> Exportar</Button>}>
              <DropdownItem icon={FileSpreadsheet} onClick={() => exportExcel(filtered, exportColumns, 'produtos.xls')}>Excel</DropdownItem>
              <DropdownItem icon={FileText} onClick={() => exportPDF({ title: 'Relatório de Produtos', subtitle: 'Kippo ERP', columns: exportColumns, rows: filtered })}>PDF</DropdownItem>
              <DropdownItem icon={FileSpreadsheet} onClick={() => exportCSV(filtered, exportColumns, 'produtos.csv')}>CSV</DropdownItem>
            </Dropdown>
            {can('produtos', 'create') && <Button onClick={openCreate}><Plus className="h-4 w-4" /> Novo produto</Button>}
          </>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 dark:border-ink-800 sm:flex-row sm:items-center">
          <Input icon={Search} placeholder="Buscar por nome, SKU, código ou barras…" value={search} onChange={(e) => setSearch(e.target.value)} containerClassName="sm:max-w-xs" />
          <div className="flex flex-wrap items-center gap-2">
            <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} placeholder="Todas categorias" className="w-auto">
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} placeholder="Todo estoque" className="w-auto">
              <option value="low">Estoque baixo</option>
              <option value="out">Sem estoque</option>
            </Select>
          </div>
        </div>
        <DataTable columns={columns} rows={paged.data} loading={loading} emptyTitle="Nenhum produto encontrado" />
        <Pagination page={paged.current} totalPages={paged.totalPages} perPage={perPage} total={paged.total} onPageChange={setPage} onPerPageChange={setPerPage} />
      </Card>

      {/* Modal CRUD */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar produto' : 'Novo produto'} size="lg"
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button><Button onClick={handleSubmit(onSubmit)}>{editing ? 'Salvar' : 'Cadastrar'}</Button></>}>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Nome *" error={errors.name?.message} {...register('name', { required: 'Obrigatório' })} className="sm:col-span-2" />
          <Input label="Código" icon={Barcode} {...register('code')} />
          <Input label="SKU" {...register('sku')} />
          <Select label="Categoria" {...register('category')}><option value="">Selecione…</option>{categories.map((c) => <option key={c} value={c}>{c}</option>)}</Select>
          <Input label="Fornecedor" {...register('supplier')} />
          <Input label="Preço de custo" type="number" step="0.01" {...register('cost')} />
          <Input label="Preço de venda" type="number" step="0.01" {...register('price')} />
          <Input label="Quantidade em estoque" type="number" {...register('stock')} />
          <Input label="Estoque mínimo" type="number" {...register('minStock')} />
          <Input label="Código de barras" icon={Barcode} className="sm:col-span-2" {...register('barcode')} />
          <div className="sm:col-span-2">
            <label className="labelBase">Fotos do produto</label>
            <div className="flex flex-wrap gap-2">
              {photos.map((src, i) => (
                <div key={i} className="relative h-20 w-20 overflow-hidden rounded-xl border border-ink-200 dark:border-ink-700">
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setValue('photos', photos.filter((_, idx) => idx !== i))} className="absolute right-1 top-1 rounded-full bg-ink-950/60 p-0.5 text-white"><Trash2 className="h-3 w-3" /></button>
                </div>
              ))}
              {photos.length < 4 && (
                <button type="button" onClick={() => document.getElementById('photo-input').click()} className="grid h-20 w-20 place-items-center rounded-xl border-2 border-dashed border-ink-200 text-ink-400 hover:border-emerald-500 hover:text-emerald-600 dark:border-ink-700">
                  <ImageIcon className="h-5 w-5" />
                </button>
              )}
              <input id="photo-input" type="file" accept="image/*" multiple className="hidden" onChange={onPhoto} />
            </div>
          </div>
          <div className="sm:col-span-2"><label className="labelBase">Descrição</label><textarea rows={3} {...register('description')} className="input-base" /></div>
        </form>
      </Modal>

      {/* Histórico de movimentações */}
      <Modal open={!!history} onClose={() => setHistory(null)} title="Histórico de movimentações" description={history?.name} size="md">
        {movements.length === 0 ? (
          <EmptyState icon={History} title="Sem movimentações" description="Ainda não há registros de entrada/saída para este produto." />
        ) : (
          <div className="space-y-2">
            {movements.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border border-ink-100 p-3 dark:border-ink-800">
                <div className="flex items-center gap-3">
                  <span className={`grid h-9 w-9 place-items-center rounded-lg ${m.qty >= 0 ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' : 'bg-red-50 text-red-600 dark:bg-red-500/10'}`}>
                    {m.qty >= 0 ? <Upload className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                  </span>
                  <div><p className="text-sm font-medium text-ink-800 dark:text-ink-100">{m.reason}</p><p className="text-xs text-ink-400">{formatDate(m.date)}</p></div>
                </div>
                <Badge tone={m.qty >= 0 ? 'emerald' : 'red'}>{m.qty > 0 ? '+' : ''}{m.qty} un.</Badge>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={confirmDelete} loading={deleting}
        message={`Excluir o produto "${toDelete?.name}"? Esta ação não pode ser desfeita.`} />
    </div>
  )
}