import type { Metadata } from 'next'
import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import AuthForm from '@/components/auth-form'
import { auth } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Create account — sift.',
  description: 'Create an account to keep your shopping watchlist private.',
}

async function SignUpContent() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect('/')
  return <AuthForm mode="sign-up" />
}

export default function SignUpPage() {
  return <Suspense fallback={<main className="auth-shell"><p className="auth-description">Checking your session…</p></main>}><SignUpContent /></Suspense>
}
