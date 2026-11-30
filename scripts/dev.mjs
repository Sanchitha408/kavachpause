#!/usr/bin/env node
// `npm run dev` runs the Express API and the Vite dev server together, so the
// app on http://localhost:5173 has a working /api proxy out of the box.
// Use `npm run dev:api` / `npm run dev:web` if you prefer two terminals.
import { spawn } from 'node:child_process'

const API_PORT = process.env.APP_PORT || '8787'
const API_TARGET = process.env.API_PROXY_TARGET || `http://127.0.0.1:${API_PORT}`
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'

const children = []
let stopping = false

function start(name, command, args, env = {}) {
  const child = spawn(command, args, {
    stdio: 'inherit',
    env: { ...process.env, ...env },
  })
  child.on('exit', (code, signal) => {
    if (stopping) return
    console.log(`\n[dev] ${name} stopped (${signal || `exit ${code}`}). Stopping the other process.`)
    stop(code ?? 1)
  })
  children.push(child)
  return child
}

function stop(code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM')
  }
  setTimeout(() => process.exit(code), 300)
}

process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))

console.log(`[dev] API on http://localhost:${API_PORT} · app on http://localhost:5173\n`)

start('api', process.execPath, ['--watch', 'server/index.js'], { APP_PORT: API_PORT })
start('web', npm, ['run', 'dev:web'], { API_PROXY_TARGET: API_TARGET })
