import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const configuredConnectionString = process.env.DATABASE_URL

if (!configuredConnectionString) {
  throw new Error('DATABASE_URL is required to connect to Neon.')
}

function normalizeConnectionString(value: string) {
  const url = new URL(value)
  const sslMode = url.searchParams.get('sslmode')
  if (sslMode && ['prefer', 'require', 'verify-ca'].includes(sslMode)) {
    url.searchParams.set('sslmode', 'verify-full')
  }
  return url.toString()
}

export const pool = new Pool({
  connectionString: normalizeConnectionString(configuredConnectionString),
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
})

export const db = drizzle(pool, { schema })
