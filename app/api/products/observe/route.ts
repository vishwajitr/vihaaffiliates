import { and, eq, sql } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { marketplaceProducts, marketplaces, priceHistory, productWatchlist, products } from '@/lib/db/schema'
import { hasSameOrigin } from '@/lib/http'
import { allowRequest } from '@/lib/rate-limit'

const MAX_BODY_LENGTH = 16_000
const MAX_PRICE = 10_000_000
const allowedFields = new Set([
  'marketplace', 'productUrl', 'externalProductId', 'title', 'brand', 'modelNumber',
  'category', 'imageUrl', 'price', 'mrp', 'seller', 'availability', 'targetPrice',
])

function optionalText(value: unknown, maxLength: number) {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string') return undefined
  const normalized = value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()
  if (normalized.length > maxLength) return undefined
  return normalized || null
}

function priceValue(value: unknown, optional = false) {
  if (optional && (value === null || value === undefined || value === '')) return null
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > MAX_PRICE) return undefined
  return value.toFixed(2)
}

function productPageUrl(value: unknown, marketplace: 'amazon-in' | 'flipkart') {
  if (typeof value !== 'string' || value.length > 1_200) return null
  try {
    const url = new URL(value)
    const hosts = marketplace === 'amazon-in' ? ['amazon.in', 'www.amazon.in'] : ['flipkart.com', 'www.flipkart.com']
    if (url.protocol !== 'https:' || !hosts.includes(url.hostname.toLowerCase()) || url.username || url.password || url.port) return null
    if (marketplace === 'amazon-in' && !/\/(?:dp|gp\/product|gp\/aw\/d)\//i.test(url.pathname)) return null
    if (marketplace === 'flipkart' && !/\/p\//i.test(url.pathname)) return null
    return `${url.origin}${url.pathname}`
  } catch {
    return null
  }
}

function safeImageUrl(value: unknown, marketplace: 'amazon-in' | 'flipkart') {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string' || value.length > 1_200) return undefined
  try {
    const url = new URL(value)
    const allowed = marketplace === 'amazon-in'
      ? ['m.media-amazon.com']
      : ['rukminim1.flixcart.com', 'rukminim2.flixcart.com']
    if (url.protocol !== 'https:' || !allowed.includes(url.hostname.toLowerCase()) || url.username || url.password || url.port) return undefined
    return url.toString()
  } catch {
    return undefined
  }
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return Response.json({ error: 'Invalid request origin.' }, { status: 403 })
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return Response.json({ error: 'Sign in required.' }, { status: 401 })

  let body: unknown
  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY_LENGTH) return Response.json({ error: 'Request is too large.' }, { status: 413 })
    body = JSON.parse(raw)
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const input = body as Record<string, unknown>
  if (Object.keys(input).some((key) => !allowedFields.has(key))) {
    return Response.json({ error: 'Unsupported fields.' }, { status: 400 })
  }

  const marketplace = input.marketplace
  if (marketplace !== 'amazon-in' && marketplace !== 'flipkart') {
    return Response.json({ error: 'Choose Amazon India or Flipkart.' }, { status: 400 })
  }

  const externalProductId = typeof input.externalProductId === 'string' ? input.externalProductId.trim() : ''
  const normalizedExternalId = marketplace === 'amazon-in' ? externalProductId.toUpperCase() : externalProductId
  const validExternalId = marketplace === 'amazon-in'
    ? /^[A-Z0-9]{10}$/.test(normalizedExternalId)
    : /^[A-Za-z0-9_-]{3,80}$/.test(normalizedExternalId)
  const title = optionalText(input.title, 300)
  const brand = optionalText(input.brand, 80)
  const modelNumber = optionalText(input.modelNumber, 80)
  const category = optionalText(input.category, 100)
  const seller = optionalText(input.seller, 120)
  const productUrl = productPageUrl(input.productUrl, marketplace)
  const imageUrl = safeImageUrl(input.imageUrl, marketplace)
  const price = priceValue(input.price)
  const mrp = priceValue(input.mrp, true)
  const targetPrice = priceValue(input.targetPrice, true)
  const availability = input.availability ?? 'unknown'

  if (!validExternalId || !title || brand === undefined || modelNumber === undefined || category === undefined || seller === undefined || !productUrl || imageUrl === undefined || price === undefined || price === null || mrp === undefined || targetPrice === undefined) {
    return Response.json({ error: 'Check the product ID, supported product URL, title, and price fields.' }, { status: 400 })
  }
  if (!['in_stock', 'out_of_stock', 'unknown'].includes(String(availability))) {
    return Response.json({ error: 'Choose a supported availability value.' }, { status: 400 })
  }
  if (!allowRequest(`observe:${session.user.id}`)) {
    return Response.json({ error: 'Too many observations. Please try again shortly.' }, { status: 429 })
  }

  const [marketplaceRow] = await db.select({ id: marketplaces.id }).from(marketplaces).where(eq(marketplaces.slug, marketplace)).limit(1)
  if (!marketplaceRow) return Response.json({ error: 'Marketplace is not configured.' }, { status: 503 })

  const lockKey = `${marketplace}:${normalizedExternalId}`
  const result = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${lockKey}, 0))`)

    const [existing] = await tx
      .select()
      .from(marketplaceProducts)
      .where(and(eq(marketplaceProducts.marketplaceId, marketplaceRow.id), eq(marketplaceProducts.externalProductId, normalizedExternalId)))
      .limit(1)

    let productId = existing?.productId
    if (productId) {
      await tx.update(products).set({
        canonicalName: title,
        brand,
        modelNumber,
        category,
        imageUrl,
        updatedAt: new Date(),
      }).where(eq(products.id, productId))
    } else {
      const [product] = await tx.insert(products).values({
        canonicalName: title,
        brand,
        modelNumber,
        category,
        imageUrl,
      }).returning({ id: products.id })
      productId = product.id
    }

    const listingValues = {
      productId,
      marketplaceId: marketplaceRow.id,
      externalProductId: normalizedExternalId,
      productTitle: title,
      productUrl,
      seller,
      currentPrice: price,
      mrp,
      availability: String(availability),
      lastCheckedAt: new Date(),
    }

    const [listing] = existing
      ? await tx.update(marketplaceProducts).set(listingValues).where(eq(marketplaceProducts.id, existing.id)).returning()
      : await tx.insert(marketplaceProducts).values(listingValues).returning()

    const priceChanged = !existing || Number(existing.currentPrice) !== Number(price)
    if (priceChanged) {
      await tx.insert(priceHistory).values({
        marketplaceProductId: listing.id,
        price,
        mrp,
        seller,
        availability: String(availability),
        source: 'user_submitted',
      })
    }

    const [watchlistItem] = await tx
      .insert(productWatchlist)
      .values({ userId: session.user.id, marketplaceProductId: listing.id, targetPrice, isActive: true })
      .onConflictDoUpdate({
        target: [productWatchlist.userId, productWatchlist.marketplaceProductId],
        set: { targetPrice, isActive: true },
      })
      .returning({ id: productWatchlist.id })

    return { listingId: listing.id, watchlistItemId: watchlistItem.id, priceChanged }
  })

  return Response.json(result, { status: 201 })
}
