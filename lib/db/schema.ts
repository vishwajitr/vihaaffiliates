import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
}, (table) => [index('session_user_id_idx').on(table.userId)])

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
}, (table) => [index('account_user_id_idx').on(table.userId)])

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const marketplaces = pgTable('marketplaces', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  domain: text('domain').notNull().unique(),
  status: text('status').notNull().default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  canonicalName: text('canonical_name').notNull(),
  brand: text('brand'),
  modelNumber: text('model_number'),
  category: text('category'),
  imageUrl: text('image_url'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const marketplaceProducts = pgTable('marketplace_products', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  marketplaceId: integer('marketplace_id').notNull().references(() => marketplaces.id),
  externalProductId: text('external_product_id').notNull(),
  productTitle: text('product_title').notNull(),
  productUrl: text('product_url').notNull(),
  seller: text('seller'),
  currentPrice: numeric('current_price', { precision: 12, scale: 2 }).notNull(),
  mrp: numeric('mrp', { precision: 12, scale: 2 }),
  availability: text('availability').notNull().default('unknown'),
  lastCheckedAt: timestamp('last_checked_at').notNull().defaultNow(),
  collectionStatus: text('collection_status').notNull().default('active'),
}, (table) => [
  uniqueIndex('marketplace_products_marketplace_external_unique').on(table.marketplaceId, table.externalProductId),
  index('marketplace_products_product_id_idx').on(table.productId),
])

export const priceHistory = pgTable('price_history', {
  id: serial('id').primaryKey(),
  marketplaceProductId: integer('marketplace_product_id').notNull().references(() => marketplaceProducts.id, { onDelete: 'cascade' }),
  price: numeric('price', { precision: 12, scale: 2 }).notNull(),
  mrp: numeric('mrp', { precision: 12, scale: 2 }),
  seller: text('seller'),
  availability: text('availability').notNull().default('unknown'),
  source: text('source').notNull(),
  recordedAt: timestamp('recorded_at').notNull().defaultNow(),
}, (table) => [index('price_history_product_recorded_at_idx').on(table.marketplaceProductId, table.recordedAt)])

export const productWatchlist = pgTable('product_watchlist', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  marketplaceProductId: integer('marketplace_product_id').notNull().references(() => marketplaceProducts.id, { onDelete: 'cascade' }),
  targetPrice: numeric('target_price', { precision: 12, scale: 2 }),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => [
  uniqueIndex('product_watchlist_user_product_unique').on(table.userId, table.marketplaceProductId),
  index('product_watchlist_user_active_idx').on(table.userId, table.isActive, table.createdAt),
])
