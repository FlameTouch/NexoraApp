import { type SchemaTypeDefinition } from 'sanity'
import { customerType } from './customerType'
import { categoryType } from './categoryType'
import { productType } from './productType'
import { orderType } from './orderType'
import { reviewType } from './reviewType'
import { filterConfigType } from './filterConfigType'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    categoryType,
    customerType,
    productType,
    orderType,
    reviewType,
    filterConfigType,
  ],
}
