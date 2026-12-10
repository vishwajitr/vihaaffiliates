'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, LoaderCircle } from 'lucide-react'

export default function ProductIntakeForm() {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setPending(true)
    setMessage('')
    setFailed(false)

    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? '').trim()
    const price = Number(value('price'))
    const mrpText = value('mrp')
    const targetText = value('targetPrice')
    const imageUrl = value('imageUrl')

    try {
      const response = await fetch('/api/products/observe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          marketplace: value('marketplace'),
          productUrl: value('productUrl'),
          externalProductId: value('externalProductId'),
          title: value('title'),
          brand: value('brand') || null,
          modelNumber: value('modelNumber') || null,
          category: value('category') || null,
          imageUrl: imageUrl || null,
          price,
          mrp: mrpText ? Number(mrpText) : null,
          targetPrice: targetText ? Number(targetText) : null,
          seller: value('seller') || null,
          availability: value('availability'),
        }),
      })

      const result = await response.json().catch(() => null)
      if (!response.ok) {
        setFailed(true)
        setMessage(result?.error ?? 'We could not save that observation. Check the product details and try again.')
        return
      }

      formElement.reset()
      setMessage('Observation saved and product added to your watchlist.')
      router.refresh()
    } catch {
      setFailed(true)
      setMessage('The observation could not be saved. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="intake-form" onSubmit={handleSubmit}>
      <div className="intake-grid">
        <div className="form-field">
          <label htmlFor="marketplace">Marketplace</label>
          <select id="marketplace" name="marketplace" required defaultValue="amazon-in">
            <option value="amazon-in">Amazon India</option>
            <option value="flipkart">Flipkart</option>
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="externalProductId">Marketplace product ID</label>
          <input autoComplete="off" id="externalProductId" maxLength={80} name="externalProductId" placeholder="ASIN or listing ID" required />
        </div>
        <div className="form-field intake-wide">
          <label htmlFor="productUrl">Product page URL</label>
          <input autoComplete="url" id="productUrl" maxLength={1200} name="productUrl" placeholder="https://www.amazon.in/..." required type="url" />
        </div>
        <div className="form-field intake-wide">
          <label htmlFor="title">Product title</label>
          <input id="title" maxLength={300} name="title" placeholder="Name shown on the product page" required />
        </div>
        <div className="form-field">
          <label htmlFor="price">Observed price (₹)</label>
          <input id="price" max={10000000} min="0.01" name="price" required step="0.01" type="number" />
        </div>
        <div className="form-field">
          <label htmlFor="targetPrice">Target price (₹, optional)</label>
          <input id="targetPrice" max={10000000} min="0.01" name="targetPrice" step="0.01" type="number" />
        </div>
        <details className="intake-optional intake-wide">
          <summary>Optional product details</summary>
          <div className="intake-grid intake-details-grid">
            <div className="form-field"><label htmlFor="brand">Brand</label><input id="brand" maxLength={80} name="brand" /></div>
            <div className="form-field"><label htmlFor="modelNumber">Model</label><input id="modelNumber" maxLength={80} name="modelNumber" /></div>
            <div className="form-field"><label htmlFor="category">Category</label><input id="category" maxLength={100} name="category" /></div>
            <div className="form-field"><label htmlFor="seller">Seller</label><input id="seller" maxLength={120} name="seller" /></div>
            <div className="form-field"><label htmlFor="mrp">MRP (₹)</label><input id="mrp" max={10000000} min="0.01" name="mrp" step="0.01" type="number" /></div>
            <div className="form-field"><label htmlFor="availability">Availability</label><select id="availability" name="availability" defaultValue="unknown"><option value="unknown">Unknown</option><option value="in_stock">In stock</option><option value="out_of_stock">Out of stock</option></select></div>
            <div className="form-field intake-wide"><label htmlFor="imageUrl">Product image URL</label><input autoComplete="url" id="imageUrl" maxLength={1200} name="imageUrl" placeholder="Marketplace product image CDN URL" type="url" /></div>
          </div>
        </details>
      </div>
      <div className="intake-submit-row">
        <p className="intake-note">Only details you observed on Amazon India or Flipkart are accepted. This form does not scrape marketplace pages.</p>
        <button className="primary-button" disabled={pending} type="submit">
          {pending ? <LoaderCircle aria-hidden="true" className="button-spinner" size={16} /> : null}
          <span>{pending ? 'Saving' : 'Save observation'}</span>
          {!pending && <ArrowRight aria-hidden="true" size={16} />}
        </button>
      </div>
      {message && <p className={failed ? 'form-error' : 'form-success'} role={failed ? 'alert' : 'status'}>{message}</p>}
    </form>
  )
}
