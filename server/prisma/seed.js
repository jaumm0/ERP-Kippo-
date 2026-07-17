import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const daysAgo = (n) => new Date(Date.now() - n * 86400000)
const hoursAgo = (n) => new Date(Date.now() - n * 3600000)

async function main() {
  console.log('🌱 Limpando base…')
  await prisma.notification.deleteMany()
  await prisma.financeEntry.deleteMany()
  await prisma.financeCategory.deleteMany()
  await prisma.movement.deleteMany()
  await prisma.sale.deleteMany()
  await prisma.budget.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.client.deleteMany()
  await prisma.user.deleteMany()
  await prisma.setting.deleteMany()

  const hash = await bcrypt.hash('kippo123', 10)
  console.log('👥 Criando usuários…')
  const users = await Promise.all([
    prisma.user.create({ data: { name: 'Ana Martins', email: 'admin@kippo.com', password: hash, role: 'admin', status: 'ativo', phone: '(11) 99999-0001', lastAccess: hoursAgo(1) } }),
    prisma.user.create({ data: { name: 'Carlos Pereira', email: 'gerente@kippo.com', password: hash, role: 'gerente', status: 'ativo', phone: '(11) 99999-0002', lastAccess: hoursAgo(26) } }),
    prisma.user.create({ data: { name: 'Juliana Souza', email: 'vendedor@kippo.com', password: hash, role: 'vendedor', status: 'ativo', phone: '(11) 99999-0003', lastAccess: hoursAgo(5) } }),
    prisma.user.create({ data: { name: 'Ricardo Lima', email: 'financeiro@kippo.com', password: hash, role: 'financeiro', status: 'ativo', phone: '(11) 99999-0004', lastAccess: hoursAgo(48) } }),
    prisma.user.create({ data: { name: 'Patrícia Gomes', email: 'estoque@kippo.com', password: hash, role: 'estoque', status: 'inativo', phone: '(11) 99999-0005', lastAccess: daysAgo(30) } }),
  ])

  console.log('🏷️  Categorias…')
  await prisma.category.createMany({ data: ['Eletrônicos', 'Acessórios', 'Papelaria', 'Alimentos', 'Vestuário', 'Limpeza'].map((name) => ({ name })) })

  console.log('📦 Produtos…')
  const products = await Promise.all([
    prisma.product.create({ data: { name: 'Notebook Kippo 14"', code: 'NT-014', sku: 'KP-NT-014', category: 'Eletrônicos', supplier: 'Tech Distribuidora', cost: 2200, price: 3299, stock: 18, minStock: 5, barcode: '7891234500011', description: 'Notebook 14" 16GB SSD 512GB.' } }),
    prisma.product.create({ data: { name: 'Mouse Sem Fio Ergo', code: 'MS-001', sku: 'KP-MS-001', category: 'Acessórios', supplier: 'Periféricos SA', cost: 35, price: 89.9, stock: 4, minStock: 10, barcode: '7891234500028', description: 'Mouse sem fio ergonômico.' } }),
    prisma.product.create({ data: { name: 'Teclado Mecânico', code: 'TC-002', sku: 'KP-TC-002', category: 'Acessórios', supplier: 'Periféricos SA', cost: 120, price: 249, stock: 22, minStock: 8, barcode: '7891234500035', description: 'Teclado mecânico ABNT2.' } }),
    prisma.product.create({ data: { name: 'Caderno Espiral 96fls', code: 'CD-096', sku: 'KP-CD-096', category: 'Papelaria', supplier: 'Papel & Cia', cost: 8, price: 19.9, stock: 120, minStock: 30, barcode: '7891234500042', description: 'Caderno espiral 96 folhas.' } }),
    prisma.product.create({ data: { name: 'Café Premium 1kg', code: 'CF-001', sku: 'KP-CF-001', category: 'Alimentos', supplier: 'Grão Seleto', cost: 22, price: 42.5, stock: 3, minStock: 15, barcode: '7891234500059', description: 'Café torra média 1kg.' } }),
  ])

  console.log('🧑‍💼 Clientes…')
  const clients = await Promise.all([
    prisma.client.create({ data: { name: 'Mercado Central Ltda', doc: '12.345.678/0001-90', type: 'pj', phone: '(11) 3030-1001', whatsapp: '(11) 99090-1001', email: 'contato@mercadocentral.com', address: 'Av. Paulista, 1000', city: 'São Paulo', state: 'SP', cep: '01310-100', notes: 'Cliente desde 2022.' } }),
    prisma.client.create({ data: { name: 'Fernanda Almeida', doc: '123.456.789-00', type: 'pf', phone: '(21) 3030-1002', whatsapp: '(21) 99090-1002', email: 'fernanda.almeida@email.com', address: 'Rua das Flores, 250', city: 'Rio de Janeiro', state: 'RJ', cep: '20000-000' } }),
    prisma.client.create({ data: { name: 'Tech Solutions ME', doc: '98.765.432/0001-10', type: 'pj', phone: '(31) 3030-1003', whatsapp: '(31) 99090-1003', email: 'financeiro@techsolutions.com', address: 'Av. Contorno, 800', city: 'Belo Horizonte', state: 'MG', cep: '30110-000', notes: 'Pagamento em 30 dias.' } }),
  ])

  console.log('🛒 Vendas…')
  await prisma.sale.createMany({
    data: [
      { number: 'PV-2024-001', clientId: clients[0].id, clientName: clients[0].name, userId: users[2].id, items: [{ productId: products[0].id, name: products[0].name, qty: 2, price: 3299 }], subtotal: 6598, discount: 100, freight: 50, tax: 659.8, total: 7207.8, status: 'pago', payment: 'Pix', createdAt: daysAgo(28) },
      { number: 'PV-2024-002', clientId: clients[2].id, clientName: clients[2].name, userId: users[2].id, items: [{ productId: products[2].id, name: products[2].name, qty: 5, price: 249 }], subtotal: 1245, discount: 0, freight: 0, tax: 124.5, total: 1369.5, status: 'emitido', payment: 'Boleto', createdAt: daysAgo(20) },
      { number: 'PV-2024-003', clientId: clients[1].id, clientName: clients[1].name, userId: users[2].id, items: [{ productId: products[3].id, name: products[3].name, qty: 10, price: 19.9 }], subtotal: 199, discount: 19.9, freight: 15, tax: 17.91, total: 212.01, status: 'pago', payment: 'Cartão', createdAt: daysAgo(12) },
    ],
  })

  console.log('📄 Orçamentos…')
  await prisma.budget.createMany({
    data: [
      { number: 'OR-2024-001', clientId: clients[2].id, clientName: clients[2].name, userId: users[2].id, items: [{ productId: products[0].id, name: products[0].name, qty: 3, price: 3299 }], subtotal: 9897, discount: 200, freight: 0, tax: 890.73, total: 10587.73, status: 'enviado', validUntil: daysAgo(-15), createdAt: daysAgo(10) },
      { number: 'OR-2024-002', clientId: clients[0].id, clientName: clients[0].name, userId: users[2].id, items: [{ productId: products[1].id, name: products[1].name, qty: 20, price: 89.9 }], subtotal: 1798, discount: 0, freight: 40, tax: 161.82, total: 1999.82, status: 'rascunho', validUntil: daysAgo(-7), createdAt: daysAgo(3) },
    ],
  })

  console.log('💰 Financeiro…')
  const cats = await Promise.all([
    prisma.financeCategory.create({ data: { name: 'Vendas', type: 'receita', color: 'emerald' } }),
    prisma.financeCategory.create({ data: { name: 'Serviços', type: 'receita', color: 'blue' } }),
    prisma.financeCategory.create({ data: { name: 'Fornecedores', type: 'despesa', color: 'red' } }),
    prisma.financeCategory.create({ data: { name: 'Aluguel', type: 'despesa', color: 'amber' } }),
    prisma.financeCategory.create({ data: { name: 'Salários', type: 'despesa', color: 'slate' } }),
  ])
  const entries = []
  for (let m = 5; m >= 0; m--) {
    const base = new Date(); base.setMonth(base.getMonth() - m)
    const d = (day) => new Date(base.getFullYear(), base.getMonth(), day)
    entries.push({ type: 'receita', categoryId: cats[0].id, amount: 7207.8, description: 'Recebimento vendas', dueDate: d(5), paidAt: d(5), status: 'pago' })
    entries.push({ type: 'receita', categoryId: cats[1].id, amount: 1500, description: 'Serviço de instalação', dueDate: d(15), paidAt: m === 0 ? null : d(15), status: m === 0 ? 'pendente' : 'pago' })
    entries.push({ type: 'despesa', categoryId: cats[2].id, amount: 4200, description: 'Compra de mercadorias', dueDate: d(8), paidAt: d(8), status: 'pago' })
    entries.push({ type: 'despesa', categoryId: cats[3].id, amount: 2800, description: 'Aluguel galpão', dueDate: d(2), paidAt: d(2), status: 'pago' })
    entries.push({ type: 'despesa', categoryId: cats[4].id, amount: 6500, description: 'Folha de pagamento', dueDate: d(28), paidAt: m === 0 ? null : d(28), status: m === 0 ? 'pendente' : 'pago' })
  }
  await prisma.financeEntry.createMany({ data: entries })

  console.log('🔔 Notificações…')
  await prisma.notification.createMany({
    data: [
      { type: 'stock', title: 'Estoque baixo: Mouse Sem Fio Ergo', message: 'Apenas 4 unidades (mínimo 10).', read: false, createdAt: hoursAgo(2) },
      { type: 'bill', title: 'Conta a vencer', message: 'Folha de pagamento vence em 3 dias.', read: false, createdAt: hoursAgo(5) },
      { type: 'sale', title: 'Nova venda #PV-2024-003', message: 'Venda registrada.', read: false, createdAt: hoursAgo(6) },
    ],
  })

  console.log('⚙️  Configurações…')
  await prisma.setting.create({ data: { data: { company: { name: 'Kippo Demo Ltda', doc: '12.345.678/0001-90', phone: '(11) 4000-0000', email: 'contato@kippo.com', address: 'Av. Paulista, 1000', city: 'São Paulo', state: 'SP', cep: '01310-100' } } } })

  console.log('✅ Seed concluído!')
  console.log('   Login: admin@kippo.com / kippo123')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })