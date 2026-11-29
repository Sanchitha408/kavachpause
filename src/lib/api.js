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
  const data = type.includes('application/json') ? await response.json() : await response.text()
  if (!response.ok) {
    const message = (data && data.error) || `request_failed_${response.status}`
    throw new ApiError(message, response.status, data)
  }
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
