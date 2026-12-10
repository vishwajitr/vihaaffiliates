import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { marketplaces, marketplaceProducts, productWatchlist, products } from '@/lib/db/schema'

export async function getWatchlistForUser(userId: string) {
  const rows = await db
    .select({
      id: productWatchlist.id,
      marketplaceProductId: marketplaceProducts.id,
      title: marketplaceProducts.productTitle,
      marketplace: marketplaces.name,
      productUrl: marketplaceProducts.productUrl,
      imageUrl: products.imageUrl,
      currentPrice: marketplaceProducts.currentPrice,
      targetPrice: productWatchlist.targetPrice,
      availability: marketplaceProducts.availability,
      lastCheckedAt: marketplaceProducts.lastCheckedAt,
      createdAt: productWatchlist.createdAt,
    })
    .from(productWatchlist)
    .innerJoin(marketplaceProducts, eq(productWatchlist.marketplaceProductId, marketplaceProducts.id))
    .innerJoin(marketplaces, eq(marketplaceProducts.marketplaceId, marketplaces.id))
    .innerJoin(products, eq(marketplaceProducts.productId, products.id))
    .where(and(eq(productWatchlist.userId, userId), eq(productWatchlist.isActive, true)))
    .orderBy(desc(productWatchlist.createdAt))

  return rows.map((row) => ({
    ...row,
    currentPrice: Number(row.currentPrice),
    targetPrice: row.targetPrice === null ? null : Number(row.targetPrice),
  }))
}
