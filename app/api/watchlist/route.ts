import { eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { marketplaceProducts, productWatchlist } from '@/lib/db/schema'
import { getWatchlistForUser } from '@/lib/dashboard-data'
import { hasSameOrigin } from '@/lib/http'
import { allowRequest } from '@/lib/rate-limit'

const MAX_TARGET_PRICE = 10_000_000

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return Response.json({ error: 'Sign in required.' }, { status: 401 })
  if (!allowRequest(`watchlist:${session.user.id}`)) {
    return Response.json({ error: 'Too many requests. Please try again shortly.' }, { status: 429 })
  }

  return Response.json({ items: await getWatchlistForUser(session.user.id) })
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return Response.json({ error: 'Invalid request origin.' }, { status: 403 })
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return Response.json({ error: 'Sign in required.' }, { status: 401 })
  if (!allowRequest(`watchlist:${session.user.id}`)) {
    return Response.json({ error: 'Too many requests. Please try again shortly.' }, { status: 429 })
  }

  let body: unknown
  try {
    const raw = await request.text()
    if (raw.length > 4_000) return Response.json({ error: 'Request is too large.' }, { status: 413 })
    body = JSON.parse(raw)
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const values = body as Record<string, unknown>
  if (Object.keys(values).some((key) => !['marketplaceProductId', 'targetPrice'].includes(key))) {
    return Response.json({ error: 'Unsupported fields.' }, { status: 400 })
  }

  const marketplaceProductId = values.marketplaceProductId
  const targetPrice = values.targetPrice ?? null
  if (!Number.isSafeInteger(marketplaceProductId) || Number(marketplaceProductId) <= 0 || !(targetPrice === null || (typeof targetPrice === 'number' && Number.isFinite(targetPrice) && targetPrice > 0 && targetPrice <= MAX_TARGET_PRICE))) {
    return Response.json({ error: 'Invalid product or target price.' }, { status: 400 })
  }

  const [product] = await db.select({ id: marketplaceProducts.id }).from(marketplaceProducts).where(eq(marketplaceProducts.id, Number(marketplaceProductId))).limit(1)
  if (!product) return Response.json({ error: 'Product not found.' }, { status: 404 })

  const [item] = await db.insert(productWatchlist).values({
    userId: session.user.id,
    marketplaceProductId: Number(marketplaceProductId),
    targetPrice: targetPrice === null ? null : targetPrice.toFixed(2),
    isActive: true,
  }).onConflictDoUpdate({
    target: [productWatchlist.userId, productWatchlist.marketplaceProductId],
    set: { targetPrice: targetPrice === null ? null : targetPrice.toFixed(2), isActive: true },
  }).returning({ id: productWatchlist.id })

  return Response.json({ id: item.id }, { status: 201 })
}
