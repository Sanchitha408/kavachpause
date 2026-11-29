// Pluggable WhatsApp OTP delivery.
//   meta   -> Meta WhatsApp Business Cloud API (text or template message)
//   twilio -> Twilio Verify with the WhatsApp channel
//   demo   -> no keys: the OTP is logged on the server and returned to the UI
//             only while demo mode is active.
const GRAPH_VERSION = process.env.WHATSAPP_GRAPH_VERSION || 'v21.0'

function requestedProvider() {
  const value = (process.env.WHATSAPP_PROVIDER || 'auto').toLowerCase()
  if (value !== 'auto') return value
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_VERIFY_SERVICE_SID) {
    return 'twilio'
  }
  if (process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) return 'meta'
  return 'demo'
}

export const whatsappProvider = requestedProvider()
export const isDemoWhatsApp = whatsappProvider === 'demo' || process.env.DEMO_MODE === '1'

export const whatsapp = {
  name: whatsappProvider,
  demo: isDemoWhatsApp,

  /** Returns { delivered: boolean, demo: boolean, error?: string } */
  async sendOtp(phone, code) {
    if (isDemoWhatsApp) {
      console.log(`[demo otp] ${phone} -> ${code}  (WhatsApp keys not set, demo mode)`)
      return { delivered: false, demo: true }
    }
    try {
      if (whatsappProvider === 'twilio') return await sendViaTwilio(phone, code)
      if (whatsappProvider === 'meta') return await sendViaMeta(phone, code)
      console.warn(`[otp] unknown WHATSAPP_PROVIDER "${whatsappProvider}" — falling back to demo log`)
      console.log(`[demo otp] ${phone} -> ${code}`)
      return { delivered: false, demo: true }
    } catch (error) {
      console.error('[otp] WhatsApp delivery failed:', error.message)
      return { delivered: false, demo: false, error: error.message }
    }
  },

  /** Twilio Verify generates and checks its own codes. Null = use local hash check. */
  async verifyOtp(phone, code) {
    if (whatsappProvider !== 'twilio' || isDemoWhatsApp) return null
    const sid = process.env.TWILIO_ACCOUNT_SID
    const token = process.env.TWILIO_AUTH_TOKEN
    const service = process.env.TWILIO_VERIFY_SERVICE_SID
    const body = new URLSearchParams({
      To: `whatsapp:${phone}`,
      Code: String(code),
    })
    const response = await fetch(
      `https://verify.twilio.com/v2/Services/${encodeURIComponent(service)}/VerificationCheck`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      },
    )
    if (!response.ok) return false
    const data = await response.json()
    return data.status === 'approved'
  },
}

async function sendViaMeta(phone, code) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID
  if (!token || !phoneNumberId) throw new Error('WhatsApp Cloud API keys missing')

  const template = (process.env.WHATSAPP_TEMPLATE_NAME || '').trim()
  const body = template
    ? {
        messaging_product: 'whatsapp',
        to: phone.replace('+', ''),
        type: 'template',
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: code },
                { type: 'text', text: process.env.WHATSAPP_OTP_TTL_MINUTES || '5' },
              ],
            },
            { type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: code }] },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        to: phone.replace('+', ''),
        type: 'text',
        text: {
          preview_url: false,
          body: `KavachPause verification code: ${code}. It expires in ${
            process.env.WHATSAPP_OTP_TTL_MINUTES || '5'
          } minutes. Never share this code.`,
        },
      }

  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(phoneNumberId)}/messages`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  )
  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`WhatsApp Cloud API ${response.status}: ${detail.slice(0, 200)}`)
  }
  return { delivered: true, demo: false }
}

async function sendViaTwilio(phone, code) {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  const service = process.env.TWILIO_VERIFY_SERVICE_SID
  if (!sid || !token || !service) throw new Error('Twilio Verify keys missing')

  const response = await fetch(
    `https://verify.twilio.com/v2/Services/${encodeURIComponent(service)}/Verifications`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ To: `whatsapp:${phone}`, Channel: 'whatsapp' }),
    },
  )
  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`Twilio Verify ${response.status}: ${detail.slice(0, 200)}`)
  }
  // Twilio's own code is authoritative; the locally generated code is unused.
  void code
  return { delivered: true, demo: false }
}
