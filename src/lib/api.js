export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data || {}
  }
}

export async function api(path, { method = 'GET', body, raw, headers, signal } = {}) {
  const options = {
    method,
    credentials: 'include',
    signal,
    headers: { ...(headers || {}) },
  }
  if (raw !== undefined) {
    options.body = raw
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`/api${path}`, options)
  } catch {
    throw new ApiError('network', 0, { error: 'network' })
  }

  const type = response.headers.get('content-type') || ''
  let data = null
  if (type.includes('application/json')) {
    try {
      data = await response.json()
    } catch {
      data = null
    }
  } else {
    data = await response.text()
  }
  if (!response.ok) {
    // A dev proxy / crashed process answers with a bare HTML body, not our JSON
    // error code. Say the server is unreachable instead of a generic failure.
    const message =
      (data && typeof data === 'object' && data.error) ||
      (response.status >= 500 ? 'server_unavailable' : `request_failed_${response.status}`)
    throw new ApiError(message, response.status, typeof data === 'object' && data ? data : { error: message })
  }
  // A static host (Vercel without a serverless API) can answer /api with the SPA
  // shell and a 200. That is not an API response, so call it unreachable rather
  // than letting the caller see a half-empty success and dead-end later.
  if (!type.includes('application/json')) {
    throw new ApiError('server_unavailable', response.status, { error: 'server_unavailable' })
  }
  if (data === null) throw new ApiError('server_error', response.status, { error: 'server_error' })
  return data
}

export const authApi = {
  me: () => api('/auth/me'),
  requestOtp: (phone) => api('/auth/request-otp', { method: 'POST', body: { phone } }),
  verifyOtp: (phone, code) => api('/auth/verify-otp', { method: 'POST', body: { phone, code } }),
  onboarding: (name, language) => api('/auth/onboarding', { method: 'POST', body: { name, language } }),
  logout: () => api('/auth/logout', { method: 'POST' }),
  bootstrap: () => api('/bootstrap'),
}

export const profileApi = {
  update: (patch) => api('/profile', { method: 'PATCH', body: patch }),
  remove: () => api('/profile', { method: 'DELETE' }),
}

export const settingsApi = {
  get: () => api('/settings'),
  update: (patch) => api('/settings', { method: 'PATCH', body: patch }),
}

export const contactsApi = {
  list: () => api('/contacts'),
  create: (contact) => api('/contacts', { method: 'POST', body: contact }),
  update: (id, patch) => api(`/contacts/${id}`, { method: 'PATCH', body: patch }),
  remove: (id) => api(`/contacts/${id}`, { method: 'DELETE' }),
}

export const activityApi = {
  recordCheck: (check) => api('/checks', { method: 'POST', body: check }),
  decidePayment: (amount, payee) => api('/payments/decide', { method: 'POST', body: { amount, payee } }),
  recordPayment: (payment) => api('/payments', { method: 'POST', body: payment }),
  weeklySummary: () => api('/summary/weekly'),
}

export const assistantApi = {
  chat: (message, lang) => api('/assistant/chat', { method: 'POST', body: { message, lang } }),
  stt: (blob, lang) =>
    api('/voice/stt', {
      method: 'POST',
      raw: blob,
      headers: { 'Content-Type': blob.type || 'audio/webm', 'x-language': lang },
    }),
  tts: (text, lang) => api('/voice/tts', { method: 'POST', body: { text, lang } }),
  status: () => api('/status'),
}
