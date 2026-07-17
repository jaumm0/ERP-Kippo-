// Dados iniciais realistas para o mock. Carregados uma única vez no localStorage.
const now = Date.now()
const daysAgo = (n) => new Date(now - n * 86400000).toISOString()
const hoursAgo = (n) => new Date(now - n * 3600000).toISOString()

export const seedUsers = [
  { id: 'u1', name: 'Ana Martins', email: 'admin@kippo.com', password: 'kippo123', role: 'admin', status: 'ativo', phone: '(11) 99999-0001', avatar: null, lastAccess: hoursAgo(1), createdAt: daysAgo(120) },
  { id: 'u2', name: 'Carlos Pereira', email: 'gerente@kippo.com', password: 'kippo123', role: 'gerente', status: 'ativo', phone: '(11) 99999-0002', avatar: null, lastAccess: hoursAgo(26), createdAt: daysAgo(110) },
  { id: 'u3', name: 'Juliana Souza', email: 'vendedor@kippo.com', password: 'kippo123', role: 'vendedor', status: 'ativo', phone: '(11) 99999-0003', avatar: null, lastAccess: hoursAgo(5), createdAt: daysAgo(90) },
  { id: 'u4', name: 'Ricardo Lima', email: 'financeiro@kippo.com', password: 'kippo123', role: 'financeiro', status: 'ativo', phone: '(11) 99999-0004', avatar: null, lastAccess: hoursAgo(48), createdAt: daysAgo(80) },
  { id: 'u5', name: 'Patrícia Gomes', email: 'estoque@kippo.com', password: 'kippo123', role: 'estoque', status: 'inativo', phone: '(11) 99999-0005', avatar: null, lastAccess: daysAgo(30), createdAt: daysAgo(60) },
]

export const seedClients = [
  { id: 'c1', name: 'Mercado Central Ltda', doc: '12.345.678/0001-90', type: 'pj', phone: '(11) 3030-1001', whatsapp: '(11) 99090-1001', email: 'contato@mercadocentral.com', address: 'Av. Paulista, 1000', city: 'São Paulo', state: 'SP', cep: '01310-100', notes: 'Cliente desde 2022.', createdAt: daysAgo(40) },
  { id: 'c2', name: 'Fernanda Almeida', doc: '123.456.789-00', type: 'pf', phone: '(21) 3030-1002', whatsapp: '(21) 99090-1002', email: 'fernanda.almeida@email.com', address: 'Rua das Flores, 250', city: 'Rio de Janeiro', state: 'RJ', cep: '20000-000', notes: '', createdAt: daysAgo(20) },
  { id: 'c3', name: 'Tech Solutions ME', doc: '98.765.432/0001-10', type: 'pj', phone: '(31) 3030-1003', whatsapp: '(31) 99090-1003', email: 'financeiro@techsolutions.com', address: 'Av. Contorno, 800', city: 'Belo Horizonte', state: 'MG', cep: '30110-000', notes: 'Pagamento em 30 dias.', createdAt: daysAgo(15) },
  { id: 'c4', name: 'João Pedro Santos', doc: '987.654.321-00', type: 'pf', phone: '(47) 3030-1004', whatsapp: '(47) 99090-1004', email: 'joao.santos@email.com', address: 'Rua do Mar, 45', city: 'Balneário Camboriú', state: 'SC', cep: '88330-000', notes: '', createdAt: daysAgo(8) },
  { id: 'c5', name: 'Padaria Pão Quente', doc: '23.456.789/0001-22', type: 'pj', phone: '(51) 3030-1005', whatsapp: '(51) 99090-1005', email: 'vendas@paoquente.com', address: 'Rua dos Padeiros, 12', city: 'Porto Alegre', state: 'RS', cep: '90000-000', notes: 'Compra semanal.', createdAt: daysAgo(3) },
  { id: 'c6', name: 'Marina Costa', doc: '456.789.123-00', type: 'pf', phone: '(85) 3030-1006', whatsapp: '(85) 99090-1006', email: 'marina.costa@email.com', address: 'Av. Beira Mar, 500', city: 'Fortaleza', state: 'CE', cep: '60165-000', notes: '', createdAt: daysAgo(1) },
]

export const seedCategories = ['Eletrônicos', 'Acessórios', 'Papelaria', 'Alimentos', 'Vestuário', 'Limpeza']

export const seedProducts = [
  { id: 'p1', name: 'Notebook Kippo 14"', code: 'NT-014', sku: 'KP-NT-014', category: 'Eletrônicos', supplier: 'Tech Distribuidora', cost: 2200, price: 3299, stock: 18, minStock: 5, barcode: '7891234500011', description: 'Notebook 14" 16GB SSD 512GB.', photos: [], createdAt: daysAgo(100) },
  { id: 'p2', name: 'Mouse Sem Fio Ergo', code: 'MS-001', sku: 'KP-MS-001', category: 'Acessórios', supplier: 'Periféricos SA', cost: 35, price: 89.9, stock: 4, minStock: 10, barcode: '7891234500028', description: 'Mouse sem fio ergonômico.', photos: [], createdAt: daysAgo(95) },
  { id: 'p3', name: 'Teclado Mecânico', code: 'TC-002', sku: 'KP-TC-002', category: 'Acessórios', supplier: 'Periféricos SA', cost: 120, price: 249, stock: 22, minStock: 8, barcode: '7891234500035', description: 'Teclado mecânico ABNT2.', photos: [], createdAt: daysAgo(90) },
  { id: 'p4', name: 'Caderno Espiral 96fls', code: 'CD-096', sku: 'KP-CD-096', category: 'Papelaria', supplier: 'Papel & Cia', cost: 8, price: 19.9, stock: 120, minStock: 30, barcode: '7891234500042', description: 'Caderno espiral 96 folhas.', photos: [], createdAt: daysAgo(80) },
  { id: 'p5', name: 'Café Premium 1kg', code: 'CF-001', sku: 'KP-CF-001', category: 'Alimentos', supplier: 'Grão Seleto', cost: 22, price: 42.5, stock: 3, minStock: 15, barcode: '7891234500059', description: 'Café torra média 1kg.', photos: [], createdAt: daysAgo(70) },
  { id: 'p6', name: 'Camiseta Kippo Algodão', code: 'CM-001', sku: 'KP-CM-001', category: 'Vestuário', supplier: 'Têxtil Brasil', cost: 15, price: 49.9, stock: 60, minStock: 20, barcode: '7891234500066', description: 'Camiseta unissex.', photos: [], createdAt: daysAgo(60) },
  { id: 'p7', name: 'Detergente Líquido 5L', code: 'DT-005', sku: 'KP-DT-005', category: 'Limpeza', supplier: 'Clean Pro', cost: 9, price: 24.9, stock: 2, minStock: 12, barcode: '7891234500073', description: 'Detergente concentrado 5L.', photos: [], createdAt: daysAgo(50) },
  { id: 'p8', name: 'Monitor 24" Full HD', code: 'MN-024', sku: 'KP-MN-024', category: 'Eletrônicos', supplier: 'Tech Distribuidora', cost: 680, price: 1199, stock: 15, minStock: 5, barcode: '7891234500080', description: 'Monitor 24" 75Hz.', photos: [], createdAt: daysAgo(45) },
]

export const seedSales = [
  { id: 's1', number: 'PV-2024-001', clientId: 'c1', items: [{ productId: 'p1', name: 'Notebook Kippo 14"', qty: 2, price: 3299 }], subtotal: 6598, discount: 100, freight: 50, tax: 659.8, total: 7207.8, status: 'pago', payment: 'Pix', createdAt: daysAgo(28), userId: 'u3' },
  { id: 's2', number: 'PV-2024-002', clientId: 'c3', items: [{ productId: 'p3', name: 'Teclado Mecânico', qty: 5, price: 249 }, { productId: 'p2', name: 'Mouse Sem Fio Ergo', qty: 5, price: 89.9 }], subtotal: 1694.5, discount: 0, freight: 0, tax: 169.45, total: 1863.95, status: 'emitido', payment: 'Boleto', createdAt: daysAgo(20), userId: 'u3' },
  { id: 's3', number: 'PV-2024-003', clientId: 'c2', items: [{ productId: 'p4', name: 'Caderno Espiral 96fls', qty: 10, price: 19.9 }], subtotal: 199, discount: 19.9, freight: 15, tax: 17.91, total: 212.01, status: 'pago', payment: 'Cartão', createdAt: daysAgo(12), userId: 'u3' },
  { id: 's4', number: 'PV-2024-004', clientId: 'c5', items: [{ productId: 'p5', name: 'Café Premium 1kg', qty: 20, price: 42.5 }], subtotal: 850, discount: 0, freight: 20, tax: 76.5, total: 946.5, status: 'pendente', payment: 'Pix', createdAt: daysAgo(4), userId: 'u2' },
  { id: 's5', number: 'PV-2024-005', clientId: 'c4', items: [{ productId: 'p6', name: 'Camiseta Kippo Algodão', qty: 3, price: 49.9 }], subtotal: 149.7, discount: 0, freight: 12, tax: 13.47, total: 175.17, status: 'pago', payment: 'Cartão', createdAt: daysAgo(2), userId: 'u3' },
  { id: 's6', number: 'PV-2024-006', clientId: 'c6', items: [{ productId: 'p8', name: 'Monitor 24" Full HD', qty: 1, price: 1199 }], subtotal: 1199, discount: 0, freight: 0, tax: 107.91, total: 1306.91, status: 'pendente', payment: 'Boleto', createdAt: hoursAgo(6), userId: 'u3' },
]

export const seedBudgets = [
  { id: 'b1', number: 'OR-2024-001', clientId: 'c3', items: [{ productId: 'p1', name: 'Notebook Kippo 14"', qty: 3, price: 3299 }, { productId: 'p2', name: 'Mouse Sem Fio Ergo', qty: 3, price: 89.9 }], subtotal: 10166.7, discount: 200, freight: 0, tax: 914.4, total: 10881.1, status: 'enviado', validUntil: daysAgo(-15), createdAt: daysAgo(10), userId: 'u3' },
  { id: 'b2', number: 'OR-2024-002', clientId: 'c1', items: [{ productId: 'p8', name: 'Monitor 24" Full HD', qty: 4, price: 1199 }], subtotal: 4796, discount: 0, freight: 40, tax: 431.64, total: 5267.64, status: 'rascunho', validUntil: daysAgo(-7), createdAt: daysAgo(3), userId: 'u3' },
  { id: 'b3', number: 'OR-2024-003', clientId: 'c5', items: [{ productId: 'p4', name: 'Caderno Espiral 96fls', qty: 50, price: 19.9 }], subtotal: 995, discount: 50, freight: 25, tax: 89.55, total: 1059.55, status: 'aprovado', validUntil: daysAgo(-2), createdAt: daysAgo(1), userId: 'u2' },
]

export const seedFinanceCategories = [
  { id: 'fc1', name: 'Vendas', type: 'receita', color: 'emerald' },
  { id: 'fc2', name: 'Serviços', type: 'receita', color: 'blue' },
  { id: 'fc3', name: 'Fornecedores', type: 'despesa', color: 'red' },
  { id: 'fc4', name: 'Aluguel', type: 'despesa', color: 'amber' },
  { id: 'fc5', name: 'Salários', type: 'despesa', color: 'slate' },
  { id: 'fc6', name: 'Marketing', type: 'despesa', color: 'teal' },
]

const financeEntries = () => {
  const entries = []
  let i = 0
  const mk = (type, categoryId, amount, due, desc, status) => ({
    id: 'f' + ++i,
    type,
    categoryId,
    amount,
    description: desc,
    dueDate: due,
    paidAt: status === 'pago' ? due : null,
    status,
    createdAt: due,
  })
  for (let m = 5; m >= 0; m--) {
    const base = new Date()
    base.setMonth(base.getMonth() - m)
    const d = (day) => new Date(base.getFullYear(), base.getMonth(), day).toISOString()
    entries.push(mk('receita', 'fc1', 7207.8, d(5), 'Recebimento PV-2024 Vendas', 'pago'))
    entries.push(mk('receita', 'fc1', 1863.95, d(10), 'Recebimento vendas online', 'pago'))
    entries.push(mk('receita', 'fc2', 1500, d(15), 'Serviço de instalação', m === 0 ? 'pendente' : 'pago'))
    entries.push(mk('despesa', 'fc3', 4200, d(8), 'Compra de mercadorias', 'pago'))
    entries.push(mk('despesa', 'fc4', 2800, d(2), 'Aluguel galpão', 'pago'))
    entries.push(mk('despesa', 'fc5', 6500, d(28), 'Folha de pagamento', m === 0 ? 'pendente' : 'pago'))
    entries.push(mk('despesa', 'fc6', 800, d(18), 'Anúncios online', m === 0 ? 'pendente' : 'pago'))
  }
  return entries
}

export const seedFinance = financeEntries()

export const seedNotifications = [
  { id: 'n1', type: 'stock', title: 'Estoque baixo: Mouse Sem Fio Ergo', message: 'Apenas 4 unidades em estoque (mínimo 10).', read: false, createdAt: hoursAgo(2) },
  { id: 'n2', type: 'bill', title: 'Conta a vencer', message: 'Folha de pagamento vence em 3 dias.', read: false, createdAt: hoursAgo(5) },
  { id: 'n3', type: 'sale', title: 'Nova venda #PV-2024-006', message: 'Venda de R$ 1.306,91 criada.', read: false, createdAt: hoursAgo(6) },
  { id: 'n4', type: 'client', title: 'Novo cliente cadastrado', message: 'Marina Costa foi adicionada.', read: true, createdAt: daysAgo(1) },
]

export const seedSettings = {
  company: {
    name: 'Kippo Demo Ltda',
    doc: '12.345.678/0001-90',
    phone: '(11) 4000-0000',
    email: 'contato@kippo.com',
    address: 'Av. Paulista, 1000',
    city: 'São Paulo',
    state: 'SP',
    cep: '01310-100',
    logo: null,
  },
  preferences: { theme: 'light', language: 'pt-BR', currency: 'BRL' },
}