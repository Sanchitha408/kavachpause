import { and, desc, eq, gte, sql } from 'drizzle-orm'
import { db, tables } from '../db/index.js'

export const DAY_MS = 24 * 60 * 60 * 1000

export async function getUserById(id) {
  const rows = await db.select().from(tables.users).where(eq(tables.users.id, id)).limit(1)
  return rows[0] || null
}

export function publicUser(user) {
  if (!user) return null
  return {
    id: user.id,
    phone: user.phone,
    name: user.name || '',
    language: user.language || 'en',
    avatar: user.avatar || '',
    createdAt: user.createdAt,
    onboarded: Boolean(user.name),
  }
}

export async function ensureSettings(userId) {
  const rows = await db.select().from(tables.settings).where(eq(tables.settings.userId, userId)).limit(1)
  if (rows[0]) return rows[0]
  const now = new Date().toISOString()
  await db.insert(tables.settings).values({ userId, updatedAt: now })
  const created = await db.select().from(tables.settings).where(eq(tables.settings.userId, userId)).limit(1)
  return created[0]
}

export async function getSettings(userId) {
  return ensureSettings(userId)
}

export async function listContacts(userId) {
  return db
    .select()
    .from(tables.contacts)
    .where(eq(tables.contacts.userId, userId))
    .orderBy(desc(tables.contacts.isPrimary), tables.contacts.id)
}

export async function activityFor(userId) {
  const [recentChecks, allPayments, contacts, settingsRow] = await Promise.all([
    db
      .select()
      .from(tables.checks)
      .where(eq(tables.checks.userId, userId))
      .orderBy(desc(tables.checks.id))
      .limit(5),
    db
      .select()
      .from(tables.payments)
      .where(eq(tables.payments.userId, userId))
      .orderBy(desc(tables.payments.id))
      .limit(50),
    listContacts(userId),
    getSettings(userId),
  ])

  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)

  const [cancelled, monthChecks] = await Promise.all([
    db
      .select({ count: sql`count(*)`, total: sql`coalesce(sum(${tables.payments.amount}), 0)` })
      .from(tables.payments)
      .where(and(eq(tables.payments.userId, userId), eq(tables.payments.status, 'cancelled'))),
    db
      .select({ count: sql`count(*)` })
      .from(tables.checks)
      .where(and(eq(tables.checks.userId, userId), gte(tables.checks.createdAt, monthStart.toISOString()))),
  ])

  const paused = Number(cancelled[0]?.count || 0)
  const protectedAmount = Number(cancelled[0]?.total || 0)
  const checksThisMonth = Number(monthChecks[0]?.count || 0)

  return {
    paused,
    protectedAmount,
    checksThisMonth,
    recentChecks,
    recentPayments: allPayments.slice(0, 8),
    contacts,
    settings: settingsRow,
  }
}
