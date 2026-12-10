'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

type AuthFormProps = { mode: 'sign-in' | 'sign-up' }

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const isSignUp = mode === 'sign-up'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    try {
      const result = isSignUp
        ? await authClient.signUp.email({
            name: String(form.get('name') ?? '').trim(),
            email,
            password,
          })
        : await authClient.signIn.email({ email, password })

      if (result.error) {
        setError(isSignUp ? 'We could not create your account. Check the details and try again.' : 'We could not sign you in. Check your email and password.')
        return
      }

      router.replace('/')
      router.refresh()
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-heading">
        <Link className="brand auth-brand" href="/" aria-label="sift home">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">sift<span>.</span></span>
        </Link>
        <div className="auth-eyebrow">SMARTER SHOPPING, SIMPLY</div>
        <h1 id="auth-heading">{isSignUp ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-description">{isSignUp ? 'Keep the products you care about close.' : 'Your watchlist is right where you left it.'}</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignUp && (
            <div className="form-field">
              <label htmlFor="name">Name</label>
              <input autoComplete="name" id="name" maxLength={80} name="name" required />
            </div>
          )}
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input autoComplete="email" id="email" maxLength={254} name="email" required type="email" />
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input autoComplete={isSignUp ? 'new-password' : 'current-password'} id="password" maxLength={128} minLength={8} name="password" required type="password" />
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button auth-submit" disabled={pending} type="submit">
            {pending ? <LoaderCircle aria-hidden="true" className="button-spinner" size={16} /> : null}
            <span>{isSignUp ? 'Create account' : 'Sign in'}</span>
            {!pending && <ArrowRight aria-hidden="true" size={16} />}
          </button>
        </form>
        <p className="auth-switch">
          {isSignUp ? 'Already have an account?' : 'New to sift?'}{' '}
          <Link href={isSignUp ? '/sign-in' : '/sign-up'}>{isSignUp ? 'Sign in' : 'Create an account'}</Link>
        </p>
        <p className="auth-privacy">Your account keeps your watchlist private.</p>
      </section>
    </main>
  )
}
