import { makeService } from './crud.js'

export const clientsService = makeService('clients', 'c', { apiResource: 'clients' })
export const productsService = makeService('products', 'p', { apiResource: 'products' })
export const usersService = makeService('users', 'u', { apiResource: 'users' })
export const financeCategoriesService = makeService('financeCategories', 'fc', { apiResource: 'finance/categories' })