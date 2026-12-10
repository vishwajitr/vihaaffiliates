import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import ShoppingDashboard from '@/components/shopping-dashboard'
import { auth } from '@/lib/auth'
import { getWatchlistForUser } from '@/lib/dashboard-data'

function DashboardFallback() {
  return <main className="auth-shell"><p className="auth-description">Loading your private watchlist…</p></main>
}

async function DashboardContent() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in')

  const items = await getWatchlistForUser(session.user.id)
  return <ShoppingDashboard userName={session.user.name} userEmail={session.user.email} items={items} />
}

export default function Home() {
  return <Suspense fallback={<DashboardFallback />}><DashboardContent /></Suspense>
}
