'use client'

import { useState, type FormEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowDownRight,
  ArrowRight,
  Bell,
  Check,
  ExternalLink,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PackagePlus,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import ProductIntakeForm from '@/components/product-intake-form'

type WatchlistItem = {
  id: number
  marketplaceProductId: number
  title: string
  marketplace: string
  productUrl: string
  imageUrl: string | null
  currentPrice: number
  targetPrice: number | null
  availability: string
  lastCheckedAt: Date | string
  createdAt: Date | string
}

type ShoppingDashboardProps = {
  userName: string
  userEmail: string
  items: WatchlistItem[]
}

const currency = (amount: number) => `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

export default function ShoppingDashboard({ userName, userEmail, items }: ShoppingDashboardProps) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [targets, setTargets] = useState<Record<number, string>>({})

  async function updateTarget(event: FormEvent<HTMLFormElement>, item: WatchlistItem) {
    event.preventDefault()
    setPendingId(item.id)
    setNotice('')
    const targetPrice = targets[item.id] ?? (item.targetPrice === null ? '' : String(item.targetPrice))

    try {
      const response = await fetch(`/api/watchlist/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetPrice: targetPrice ? Number(targetPrice) : null }),
      })
      if (!response.ok) throw new Error('Request failed')
      setNotice('Target price saved.')
      router.refresh()
    } catch {
      setNotice('Could not save that target price. Try again.')
    } finally {
      setPendingId(null)
    }
  }

  async function removeItem(item: WatchlistItem) {
    setPendingId(item.id)
    setNotice('')
    try {
      const response = await fetch(`/api/watchlist/${item.id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Request failed')
      setNotice(`${item.title} removed from your watchlist.`)
      router.refresh()
    } catch {
      setNotice('Could not update your watchlist. Try again.')
    } finally {
      setPendingId(null)
    }
  }

  async function signOut() {
    await authClient.signOut()
    router.replace('/sign-in')
    router.refresh()
  }

  const targetCount = items.filter((item) => item.targetPrice !== null).length
  const latestObservation = items[0]?.lastCheckedAt
    ? new Date(items[0].lastCheckedAt).toISOString().slice(0, 10)
    : null

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <Link className="brand" href="/#overview" aria-label="sift home">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">sift<span>.</span></span>
        </Link>
        <div className="workspace-label">YOUR SPACE</div>
        <nav aria-label="Main navigation" className="side-nav">
          <Link className="nav-item nav-item-active" href="/#overview"><LayoutDashboard size={17} strokeWidth={1.8} /><span>Overview</span></Link>
          <Link className="nav-item" href="/#watchlist"><Heart size={17} strokeWidth={1.8} /><span>My watchlist</span><span className="nav-count">{items.length}</span></Link>
          <Link className="nav-item" href="/#add-product"><Bell size={17} strokeWidth={1.8} /><span>Track a product</span></Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Tag size={16} /></div>
            <p className="tip-title">Build a useful history.</p>
            <p className="tip-copy">Record prices you see on supported marketplaces. No background scraping.</p>
            <Link href="/#add-product">Add an observation <ArrowRight size={14} /></Link>
          </div>
          <div className="profile-row">
            <div className="avatar" aria-hidden="true">{userName.slice(0, 1).toUpperCase()}</div>
            <div className="profile-text"><strong>{userName}</strong><span>{userEmail}</span></div>
            <button aria-label="Sign out" className="profile-action" onClick={signOut} type="button"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      {menuOpen && <button aria-label="Close navigation" className="sidebar-scrim" onClick={() => setMenuOpen(false)} type="button" />}

      <main className="main-panel" id="overview">
        <header className="topbar">
          <button aria-label="Open navigation" className="mobile-menu icon-button" onClick={() => setMenuOpen(true)} type="button"><Menu size={19} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-divider">/</span><strong>Overview</strong></div>
          <div className="topbar-actions"><span className="account-email">{userEmail}</span><button aria-label="Sign out" className="icon-button" onClick={signOut} type="button"><LogOut size={17} /></button></div>
        </header>

        <div className="content-wrap account-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="live-dot" /> YOUR SHOPPING, IN SIGHT</div>
              <h1>Welcome, {userName.split(' ')[0]}<span className="greeting-dot">.</span></h1>
              <p className="welcome-copy">Your tracked products and observations, in one place.</p>
            </div>
            <Link className="outline-button add-product-link" href="#add-product"><PackagePlus size={15} /><span>Add product</span></Link>
          </section>

          <div className="data-notice"><span className="demo-mark">i</span><span><strong>Real observations only.</strong> Prices are submitted by signed-in users from supported product pages; this app does not scrape marketplaces.</span></div>

          <section aria-label="Shopping overview" className="metric-grid account-metrics">
            <article className="metric-card metric-featured"><div className="metric-top"><span className="metric-label">Tracked products</span><span className="metric-icon"><ShoppingBag size={17} /></span></div><div className="metric-value">{String(items.length).padStart(2, '0')}</div><div className="metric-foot"><span>in your private watchlist</span></div></article>
            <article className="metric-card"><div className="metric-top"><span className="metric-label">Target prices</span><span className="metric-icon"><Tag size={17} /></span></div><div className="metric-value">{String(targetCount).padStart(2, '0')}</div><div className="metric-foot"><span>price goals set</span></div></article>
            <article className="metric-card"><div className="metric-top"><span className="metric-label">Latest observation</span><span className="metric-icon"><ArrowDownRight size={17} /></span></div><div className="metric-value metric-date">{latestObservation ?? '—'}</div><div className="metric-foot"><span>from your product visits</span></div></article>
          </section>

          <section className="panel intake-panel" id="add-product">
            <div className="section-heading intake-heading">
              <div><div className="section-kicker">PRICE TRACKING</div><h2>Record a product you checked</h2><p>Enter product details you observed on Amazon India or Flipkart.</p></div>
              <span className="intake-icon"><PackagePlus size={18} /></span>
            </div>
            <ProductIntakeForm />
          </section>

          <section className="products-section account-watchlist" id="watchlist">
            <div className="section-heading products-heading"><div><div className="section-kicker">YOUR WATCHLIST</div><h2>Products you are tracking <span className="product-count">{items.length}</span></h2></div></div>
            {items.length ? (
              <div className="tracked-list">
                {items.map((item) => (
                  <article className="tracked-card" key={item.id}>
                    {item.imageUrl ? <div className="tracked-image"><Image alt="" src={item.imageUrl} width={72} height={72} /></div> : <div className="tracked-image tracked-image-empty"><ShoppingBag aria-hidden="true" size={20} /></div>}
                    <div className="tracked-details">
                      <div className="tracked-title-row"><div><h3>{item.title}</h3><p>{item.marketplace} <span>·</span> <a href={item.productUrl} rel="noreferrer" target="_blank">View product <ExternalLink size={11} /></a></p></div><span className="availability"><span /> {item.availability.replace('_', ' ')}</span></div>
                      <div className="tracked-price-row"><strong>{currency(item.currentPrice)}</strong><span>Observed price</span><span className="tracked-time">Last checked {new Date(item.lastCheckedAt).toISOString().slice(0, 10)}</span></div>
                      <form className="target-edit-form" onSubmit={(event) => updateTarget(event, item)}>
                        <label htmlFor={`target-${item.id}`}>Target price (₹)</label>
                        <input aria-label={`Target price for ${item.title}`} id={`target-${item.id}`} max="10000000" min="0.01" onChange={(event) => setTargets((current) => ({ ...current, [item.id]: event.target.value }))} step="0.01" type="number" value={targets[item.id] ?? (item.targetPrice === null ? '' : String(item.targetPrice))} />
                        <button className="small-button" disabled={pendingId === item.id} type="submit">{pendingId === item.id ? 'Saving…' : 'Save target'}</button>
                        <button className="remove-button" disabled={pendingId === item.id} onClick={() => removeItem(item)} type="button">Remove</button>
                      </form>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-watchlist"><div className="empty-watchlist-icon"><Heart size={20} /></div><h3>Your watchlist is ready for its first product.</h3><p>Record an observation above to add it here. Your list is private to your account.</p><Link className="text-button" href="#add-product">Add your first product <ArrowRight size={15} /></Link></div>
            )}
          </section>
          <footer className="page-footer"><span>© 2025 sift. Smarter shopping, simply.</span><span>Amazon India <span className="footer-separator">·</span> Flipkart</span></footer>
        </div>
      </main>
      {notice && <div className="toast" role="status"><Check size={16} />{notice}<button aria-label="Dismiss message" onClick={() => setNotice('')} type="button"><X size={14} /></button></div>}
    </div>
  )
}
