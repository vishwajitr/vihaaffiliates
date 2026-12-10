'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowDownRight,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  ExternalLink,
  Heart,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Search,
  Settings2,
  ShoppingBag,
  Sparkles,
  Tag,
  TrendingDown,
  X,
} from 'lucide-react'

const products = [
  {
    id: 'headphones',
    name: 'Sony WH-1000XM5',
    category: 'Headphones',
    marketplace: 'Amazon India',
    price: 24990,
    previousPrice: 29990,
    target: 22999,
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=240&q=80',
    alt: 'Black over-ear wireless headphones',
    color: 'stone',
    sparkline: [35, 37, 34, 32, 35, 29, 30, 26, 28, 23, 25, 20],
  },
  {
    id: 'watch',
    name: 'Apple Watch Series 10',
    category: 'Wearables',
    marketplace: 'Flipkart',
    price: 39900,
    previousPrice: 42900,
    target: 36999,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=240&q=80',
    alt: 'Minimal wristwatch with a dark face',
    color: 'sand',
    sparkline: [36, 35, 37, 34, 31, 32, 30, 29, 30, 27, 26, 24],
  },
  {
    id: 'camera',
    name: 'Canon EOS R50',
    category: 'Cameras',
    marketplace: 'Amazon India',
    price: 58990,
    previousPrice: 64990,
    target: 54999,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=240&q=80',
    alt: 'Compact mirrorless camera with lens',
    color: 'blue',
    sparkline: [35, 36, 34, 36, 32, 31, 33, 29, 30, 25, 24, 22],
  },
]

const chartData = [
  { date: 'May 04', price: 28990 },
  { date: 'May 08', price: 27990 },
  { date: 'May 12', price: 28490 },
  { date: 'May 16', price: 26990 },
  { date: 'May 20', price: 27490 },
  { date: 'May 24', price: 25990 },
  { date: 'May 28', price: 26490 },
  { date: 'Jun 01', price: 24990 },
]

const periods = ['7 days', '30 days', '3 months', '1 year']
const currency = (value: number) => `₹${value.toLocaleString('en-IN')}`

function MiniTrend({ values }: { values: number[] }) {
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${value}`).join(' ')
  return (
    <svg viewBox="0 0 100 42" aria-hidden="true" className="mini-trend">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function ShoppingDashboard() {
  const [period, setPeriod] = useState('30 days')
  const [activeNav, setActiveNav] = useState('Overview')
  const [tracked, setTracked] = useState<string[]>(['headphones', 'watch', 'camera'])
  const [query, setQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const filteredProducts = useMemo(
    () => products.filter((product) => `${product.name} ${product.category} ${product.marketplace}`.toLowerCase().includes(query.toLowerCase())),
    [query],
  )

  function toggleTracking(id: string, name: string) {
    const alreadyTracked = tracked.includes(id)
    setTracked((current) => alreadyTracked ? current.filter((item) => item !== id) : [...current, id])
    setNotice(alreadyTracked ? `${name} removed from this preview watchlist` : `${name} added to this preview watchlist`)
    window.setTimeout(() => setNotice(''), 2600)
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#overview" aria-label="Sift home">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">sift<span>.</span></span>
        </a>
        <div className="workspace-label">YOUR SPACE</div>
        <nav aria-label="Main navigation" className="side-nav">
          {[
            { label: 'Overview', icon: LayoutDashboard },
            { label: 'My watchlist', icon: Heart, count: tracked.length },
            { label: 'Price alerts', icon: Bell, count: 2 },
            { label: 'Deals & coupons', icon: Tag },
          ].map(({ label, icon: Icon, count }) => (
            <button
              className={`nav-item ${activeNav === label ? 'nav-item-active' : ''}`}
              key={label}
              onClick={() => { setActiveNav(label); setMenuOpen(false) }}
              type="button"
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {count !== undefined && <span className="nav-count">{count}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Sparkles size={16} /></div>
            <p className="tip-title">A little patience pays.</p>
            <p className="tip-copy">Prices on your list are down an average of 12% this month.</p>
            <button type="button" onClick={() => setActiveNav('My watchlist')}>See your list <ArrowRight size={14} /></button>
          </div>
          <button className="nav-item settings-link" type="button" onClick={() => setActiveNav('Settings')}>
            <Settings2 size={17} strokeWidth={1.8} /><span>Settings</span>
          </button>
          <div className="profile-row">
            <div className="avatar">A</div>
            <div className="profile-text"><strong>Aditya Sharma</strong><span>Free account</span></div>
            <MoreHorizontal size={18} className="profile-more" />
          </div>
        </div>
      </aside>

      {menuOpen && <button aria-label="Close navigation" className="sidebar-scrim" onClick={() => setMenuOpen(false)} type="button" />}

      <main className="main-panel" id="overview">
        <header className="topbar">
          <button aria-label="Open navigation" className="mobile-menu icon-button" onClick={() => setMenuOpen(true)} type="button"><Menu size={19} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-divider">/</span><strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            {showSearch && <input autoFocus aria-label="Search tracked products" className="search-input" onChange={(event) => setQuery(event.target.value)} placeholder="Search your products" value={query} />}
            <button aria-label={showSearch ? 'Close search' : 'Search'} className="icon-button" onClick={() => { setShowSearch((value) => !value); setQuery('') }} type="button">{showSearch ? <X size={18} /> : <Search size={18} />}</button>
            <button aria-label="Notifications" className="icon-button notification-button" type="button" onClick={() => setActiveNav('Price alerts')}><Bell size={18} /><span /></button>
            <button className="help-button" type="button" onClick={() => setNotice('Price insights help is coming soon')}><CircleHelp size={16} /><span>Help</span></button>
          </div>
        </header>

        <div className="content-wrap">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="live-dot" /> YOUR SHOPPING, IN SIGHT</div>
              <h1>Good morning, Aditya<span className="greeting-dot">.</span></h1>
              <p className="welcome-copy">A smarter day to find the right price.</p>
            </div>
            <div className="updated-note"><Clock3 size={14} /><span>Updated just now</span><ChevronDown size={14} /></div>
          </section>

          <div className="demo-note"><span className="demo-mark">i</span><span><strong>Preview workspace</strong> — example prices and products for the interface preview. Live marketplace data is not connected yet.</span><button type="button" aria-label="Dismiss preview notice" onClick={(event) => event.currentTarget.parentElement?.remove()}><X size={15} /></button></div>

          <section aria-label="Shopping overview" className="metric-grid">
            <article className="metric-card metric-featured">
              <div className="metric-top"><span className="metric-label">Price drops found</span><span className="metric-icon"><TrendingDown size={17} /></span></div>
              <div className="metric-value">08</div>
              <div className="metric-foot"><span className="metric-change"><ArrowDownRight size={14} /> 3 new today</span><span>across your list</span></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span className="metric-label">Tracked products</span><span className="metric-icon"><ShoppingBag size={17} /></span></div>
              <div className="metric-value">{String(tracked.length).padStart(2, '0')}</div>
              <div className="metric-foot"><span>{tracked.length} marketplaces</span><span className="metric-dot teal" /></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span className="metric-label">Potential savings</span><span className="metric-icon"><Tag size={17} /></span></div>
              <div className="metric-value">₹4,280</div>
              <div className="metric-foot"><span>if you buy at target</span><span className="metric-dot orange" /></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span className="metric-label">At lowest price</span><span className="metric-icon"><Sparkles size={17} /></span></div>
              <div className="metric-value">02</div>
              <div className="metric-foot"><span>good time to buy</span><span className="lowest-badge">BUY NOW</span></div>
            </article>
          </section>

          <section className="insight-grid">
            <article className="panel chart-panel">
              <div className="section-heading chart-heading">
                <div><div className="section-kicker">PRICE HISTORY</div><h2>Sony WH-1000XM5</h2><p>Amazon India <span className="subtle-separator">·</span> Black</p></div>
                <button className="outline-button" type="button" onClick={() => setNotice('Product detail view is part of the next build')}><span>View product</span><ExternalLink size={14} /></button>
              </div>
              <div className="chart-summary"><span className="chart-current">₹24,990</span><span className="chart-trend"><ArrowDownRight size={15} /> 16.7%</span><span className="chart-context">vs. last month</span></div>
              <div className="chart-wrap" aria-label="Price history chart for Sony headphones">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 14, right: 4, left: 2, bottom: 0 }}>
                    <defs><linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--brand)" stopOpacity={0.16} /><stop offset="95%" stopColor="var(--brand)" stopOpacity={0.005} /></linearGradient></defs>
                    <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 5" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={10} />
                    <YAxis orientation="right" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(value: number) => `₹${Math.round(value / 1000)}k`} domain={[22000, 31000]} width={42} />
                    <Tooltip formatter={(value) => [currency(Number(value)), 'Price']} contentStyle={{ borderRadius: 12, borderColor: 'var(--line)', fontSize: 12, boxShadow: '0 8px 24px rgba(20,40,35,.08)' }} labelStyle={{ color: 'var(--muted)', marginBottom: 4 }} />
                    <Area type="monotone" dataKey="price" stroke="var(--brand)" strokeWidth={2.5} fill="url(#priceFill)" dot={false} activeDot={{ r: 4, fill: 'var(--brand)', stroke: 'white', strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-footer"><span><span className="legend-dot" /> Price on Amazon India</span><div className="period-tabs" aria-label="Price chart period">{periods.map((item) => <button aria-pressed={period === item} className={period === item ? 'period-active' : ''} key={item} onClick={() => setPeriod(item)} type="button">{item}</button>)}</div></div>
            </article>

            <article className="panel price-card">
              <div className="section-heading"><div><div className="section-kicker">PRICE SNAPSHOT</div><h2>At a glance</h2></div><button className="more-button" aria-label="More price details" type="button" onClick={() => setNotice('More price details are coming soon')}><MoreHorizontal size={19} /></button></div>
              <div className="snapshot-product"><div className="snapshot-image"><Image alt="Black wireless headphones" src={products[0].image} width={96} height={90} /></div><div><strong>Sony WH-1000XM5</strong><span>Amazon India · 30 days</span></div></div>
              <div className="price-list">
                <div><span>Current price</span><strong>₹24,990</strong></div>
                <div><span>Lowest recorded</span><strong className="price-green">₹23,490 <small>May 18</small></strong></div>
                <div><span>30-day average</span><strong>₹27,830</strong></div>
                <div><span>MRP</span><strong className="price-muted">₹34,990</strong></div>
              </div>
              <div className="buy-signal"><div className="signal-icon"><TrendingDown size={16} /></div><p><strong>Good time to buy</strong><span>Only 6% above its lowest price</span></p><ArrowRight size={16} /></div>
            </article>
          </section>

          <section className="products-section">
            <div className="section-heading products-heading"><div><div className="section-kicker">YOUR WATCHLIST</div><h2>Worth keeping an eye on <span className="product-count">{filteredProducts.length}</span></h2></div><button className="text-button" type="button" onClick={() => setActiveNav('My watchlist')}>View all <ArrowRight size={15} /></button></div>
            <div className="product-grid">
              {filteredProducts.map((product) => {
                const isTracked = tracked.includes(product.id)
                return (
                  <article className="product-card" key={product.id}>
                    <div className={`product-image product-image-${product.color}`}><Image alt={product.alt} src={product.image} width={480} height={320} loading="lazy" /><button aria-label={isTracked ? `Remove ${product.name} from watchlist` : `Track ${product.name}`} aria-pressed={isTracked} className={`save-button ${isTracked ? 'save-active' : ''}`} onClick={() => toggleTracking(product.id, product.name)} type="button"><Heart size={16} fill={isTracked ? 'currentColor' : 'none'} /></button><span className="drop-tag"><TrendingDown size={12} /> DROP</span></div>
                    <div className="product-info"><div className="product-title-row"><div><h3>{product.name}</h3><p>{product.category} <span>·</span> {product.marketplace}</p></div><MiniTrend values={product.sparkline} /></div>
                      <div className="product-price-row"><div><span className="current-price">{currency(product.price)}</span><span className="old-price">{currency(product.previousPrice)}</span></div><span className="price-change"><ArrowDownRight size={13} /> {Math.round((1 - product.price / product.previousPrice) * 100)}%</span></div>
                      <div className="target-row"><span>Target {currency(product.target)}</span><span>{currency(product.price - product.target)} to go</span></div><div className="target-track"><span style={{ width: `${Math.max(22, Math.min(90, (product.target / product.price) * 100))}%` }} /></div>
                      <div className="card-bottom"><span className="availability"><span /> In stock</span><button onClick={() => toggleTracking(product.id, product.name)} type="button">{isTracked ? <><Check size={14} /> Tracking</> : <><Bell size={14} /> Track price</>}</button></div>
                    </div>
                  </article>
                )
              })}
              {filteredProducts.length === 0 && <div className="empty-search"><Search size={18} /><p>No tracked products match “{query}”.</p><button onClick={() => setQuery('')} type="button">Clear search</button></div>}
            </div>
          </section>

          <section className="bottom-row">
            <article className="panel activity-panel"><div className="section-heading"><div><div className="section-kicker">RECENT ACTIVITY</div><h2>Good things are moving</h2></div><button className="more-button" aria-label="More activity" type="button"><MoreHorizontal size={19} /></button></div>
              <div className="activity-list"><div className="activity-item"><div className="activity-thumb activity-headphones"><Image alt="" src={products[0].image} width={74} height={74} /></div><div className="activity-copy"><strong>Sony WH-1000XM5</strong><span>Price dropped on Amazon India</span></div><span className="activity-savings">−₹5,000</span><span className="activity-time">2h ago</span></div><div className="activity-item"><div className="activity-thumb activity-camera"><Image alt="" src={products[2].image} width={74} height={74} /></div><div className="activity-copy"><strong>Canon EOS R50</strong><span>Back in stock on Amazon India</span></div><span className="in-stock-pill">In stock</span><span className="activity-time">Yesterday</span></div></div>
            </article>
            <article className="panel alert-panel"><div className="section-heading"><div><div className="section-kicker">PRICE ALERTS</div><h2>Your next good buy</h2></div><button className="more-button" aria-label="More alert details" type="button"><MoreHorizontal size={19} /></button></div>
              <div className="alert-content"><div className="alert-product-icon"><Image alt="" src={products[1].image} width={76} height={76} /></div><div className="alert-product-info"><strong>Apple Watch Series 10</strong><span>Target price · {currency(36999)}</span></div><span className="alert-status">NEAR TARGET</span></div><div className="alert-progress"><div className="alert-progress-label"><span>Current {currency(39900)}</span><span>Target {currency(36999)}</span></div><div className="alert-track"><span /></div><div className="alert-distance">Just {currency(2901)} away <span>— you&apos;ll hear from us</span></div></div><button className="manage-alerts" onClick={() => setActiveNav('Price alerts')} type="button">Manage alerts <ArrowRight size={15} /></button>
            </article>
          </section>
          <footer className="page-footer"><span>© 2025 sift. Smarter shopping, simply.</span><span>Independent price insights <span className="footer-separator">·</span> Built for India</span></footer>
        </div>
      </main>
      {notice && <div className="toast" role="status"><Check size={16} />{notice}<button aria-label="Dismiss message" onClick={() => setNotice('')} type="button"><X size={14} /></button></div>}
    </div>
  )
}
