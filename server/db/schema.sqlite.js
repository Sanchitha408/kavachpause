// SQLite table definitions (default for local + Docker).
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  phone: text('phone').notNull().unique(),
  name: text('name'),
  language: text('language').notNull().default('en'),
  avatar: text('avatar'),
  createdAt: text('created_at').notNull(),
})

export const otpCodes = sqliteTable('otp_codes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  phone: text('phone').notNull(),
  codeHash: text('code_hash').notNull(),
  expiresAt: text('expires_at').notNull(),
  attempts: integer('attempts').notNull().default(0),
  consumed: integer('consumed').notNull().default(0),
  createdAt: text('created_at').notNull(),
})

export const otpRequests = sqliteTable('otp_requests', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  phone: text('phone').notNull(),
  createdAt: text('created_at').notNull(),
})

export const checks = sqliteTable('checks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  transcript: text('transcript').notNull(),
  level: text('level').notNull(),
  score: integer('score').notNull().default(0),
  category: text('category'),
  amount: integer('amount'),
  payee: text('payee'),
  createdAt: text('created_at').notNull(),
})

export const payments = sqliteTable('payments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  amount: integer('amount'),
  payee: text('payee'),
  status: text('status').notNull(),
  createdAt: text('created_at').notNull(),
})

export const contacts = sqliteTable('contacts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  name: text('name').notNull(),
  relation: text('relation'),
  phone: text('phone').notNull(),
  isPrimary: integer('is_primary').notNull().default(0),
  createdAt: text('created_at').notNull(),
})

export const settings = sqliteTable('settings', {
  userId: integer('user_id').primaryKey(),
  assistantName: text('assistant_name').notNull().default('Kavach'),
  language: text('language').notNull().default('en'),
  voiceSpeed: text('voice_speed').notNull().default('normal'),
  voiceType: text('voice_type').notNull().default('auto'),
  textSize: text('text_size').notNull().default('normal'),
  highContrast: integer('high_contrast').notNull().default(0),
  sensitivity: text('sensitivity').notNull().default('normal'),
  dailyLimit: integer('daily_limit').notNull().default(5000),
  weeklySummary: integer('weekly_summary').notNull().default(0),
  wakeWord: integer('wake_word').notNull().default(0),
  updatedAt: text('updated_at').notNull(),
})

export const payees = sqliteTable('payees', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  nameKey: text('name_key').notNull(),
  createdAt: text('created_at').notNull(),
})
