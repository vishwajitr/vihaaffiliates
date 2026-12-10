import type { Metadata } from 'next'
import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import AuthForm from '@/components/auth-form'
import { auth } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Sign in — sift.',
  description: 'Sign in to view and manage your private shopping watchlist.',
}

async function SignInContent() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect('/')
  return <AuthForm mode="sign-in" />
}

export default function SignInPage() {
  return <Suspense fallback={<main className="auth-shell"><p className="auth-description">Checking your session…</p></main>}><SignInContent /></Suspense>
}
