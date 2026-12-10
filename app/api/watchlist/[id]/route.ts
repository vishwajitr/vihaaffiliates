import { and, eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { productWatchlist } from '@/lib/db/schema'
import { hasSameOrigin } from '@/lib/http'
import { allowRequest } from '@/lib/rate-limit'

const MAX_TARGET_PRICE = 10_000_000

type RouteContext = { params: Promise<{ id: string }> }

async function authorizedItem(request: Request, context: RouteContext) {
  if (!hasSameOrigin(request)) return { response: Response.json({ error: 'Invalid request origin.' }, { status: 403 }) }
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return { response: Response.json({ error: 'Sign in required.' }, { status: 401 }) }
  if (!allowRequest(`watchlist:${session.user.id}`)) {
    return { response: Response.json({ error: 'Too many requests. Please try again shortly.' }, { status: 429 }) }
  }

  const itemId = Number((await context.params).id)
  if (!Number.isSafeInteger(itemId) || itemId <= 0) {
    return { response: Response.json({ error: 'Invalid watchlist item.' }, { status: 400 }) }
  }

  return { userId: session.user.id, itemId }
}

export async function PATCH(request: Request, context: RouteContext) {
  const access = await authorizedItem(request, context)
  if ('response' in access) return access.response

  let body: unknown
  try {
    const raw = await request.text()
    if (raw.length > 2_000) return Response.json({ error: 'Request is too large.' }, { status: 413 })
    body = JSON.parse(raw)
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const fields = body as Record<string, unknown>
  if (Object.keys(fields).length === 0 || Object.keys(fields).some((key) => !['targetPrice', 'isActive'].includes(key))) {
    return Response.json({ error: 'Unsupported fields.' }, { status: 400 })
  }

  const updates: { targetPrice?: string | null; isActive?: boolean } = {}
  if ('targetPrice' in fields) {
    const value = fields.targetPrice
    if (!(value === null || (typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= MAX_TARGET_PRICE))) {
      return Response.json({ error: 'Invalid target price.' }, { status: 400 })
    }
    updates.targetPrice = value === null ? null : value.toFixed(2)
  }
  if ('isActive' in fields) {
    if (typeof fields.isActive !== 'boolean') return Response.json({ error: 'Invalid active status.' }, { status: 400 })
    updates.isActive = fields.isActive
  }

  const [item] = await db.update(productWatchlist).set(updates)
    .where(and(eq(productWatchlist.id, access.itemId), eq(productWatchlist.userId, access.userId)))
    .returning({ id: productWatchlist.id })

  if (!item) return Response.json({ error: 'Watchlist item not found.' }, { status: 404 })
  return Response.json({ id: item.id })
}

export async function DELETE(request: Request, context: RouteContext) {
  const access = await authorizedItem(request, context)
  if ('response' in access) return access.response

  const [item] = await db.delete(productWatchlist)
    .where(and(eq(productWatchlist.id, access.itemId), eq(productWatchlist.userId, access.userId)))
    .returning({ id: productWatchlist.id })

  if (!item) return Response.json({ error: 'Watchlist item not found.' }, { status: 404 })
  return Response.json({ id: item.id })
}
