// Database bootstrap.
// - Default: SQLite file inside the container (better-sqlite3).
// - Set DATABASE_URL=postgres://... for a hosted Postgres (Supabase / Neon).
// The query code is shared because both schemas expose identical table names.
import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { drizzle as drizzleSqlite } from 'drizzle-orm/better-sqlite3'
import * as sqliteSchema from './schema.sqlite.js'

const rawUrl = (process.env.DATABASE_URL || '').trim()
const isPostgres = /^postgres(ql)?:\/\//i.test(rawUrl)

export const dialect = isPostgres ? 'pg' : 'sqlite'
export const tables = isPostgres ? await import('./schema.pg.js') : sqliteSchema

let db
let sqliteClient = null

if (isPostgres) {
  const [{ drizzle }, { Pool }] = await Promise.all([
    import('drizzle-orm/node-postgres'),
    import('pg'),
  ])
  const pool = new Pool({
    connectionString: rawUrl,
    ssl: /sslmode=require|supabase|neon\.tech/i.test(rawUrl) ? { rejectUnauthorized: false } : undefined,
  })
  db = drizzle(pool)
} else {
  const file = sqliteFile(rawUrl)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const sqlite = new Database(file)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  sqliteClient = sqlite
  db = drizzleSqlite(sqlite)
}

export { db }

function sqliteFile(url) {
  if (url.startsWith('file:')) return url.slice('file:'.length)
  if (url && !url.includes('://')) return url
  return process.env.SQLITE_PATH || path.join(process.cwd(), 'data', 'kavach.db')
}

/** Apply pending SQL migrations from server/db/migrations/<dialect>. */
export async function migrate() {
  const dir = path.join(import.meta.dirname, 'migrations', dialect)
  const files = fs.readdirSync(dir).filter((name) => name.endsWith('.sql')).sort()

  if (dialect === 'sqlite') {
    db.run('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
    const applied = new Set(db.all('SELECT name FROM schema_migrations').map((row) => row.name))
    for (const file of files) {
      if (applied.has(file)) continue
      const script = fs.readFileSync(path.join(dir, file), 'utf8')
      sqliteClient.transaction(() => {
        sqliteClient.exec(script)
        sqliteClient.prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)').run(file, new Date().toISOString())
      })()
      console.log(`[db] applied ${file}`)
    }
    return
  }

  const { sql } = await import('drizzle-orm')
  await db.execute(sql`CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)`)
  const appliedRows = (await db.execute(sql`SELECT name FROM schema_migrations`)).rows
  const applied = new Set(appliedRows.map((row) => row.name))
  for (const file of files) {
    if (applied.has(file)) continue
    const script = fs.readFileSync(path.join(dir, file), 'utf8')
    for (const statement of script.split(';').map((part) => part.trim()).filter(Boolean)) {
      await db.execute(sql.raw(statement))
    }
    await db.execute(sql`INSERT INTO schema_migrations (name, applied_at) VALUES (${file}, ${new Date().toISOString()})`)
    console.log(`[db] applied ${file}`)
  }
}
