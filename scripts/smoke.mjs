import { chromium } from 'playwright-core'

const BASE = process.env.BASE || 'http://localhost:3000'
const PHONE = `98${String(Date.now()).slice(-8)}`
const errors = []
const results = []
const log = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${detail ? ` (${detail})` : ''}`)
}

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
const page = await context.newPage()
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`)
})
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))

try {
  // ---------- landing ----------
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  log('landing hero visible', await page.getByRole('heading', { level: 1 }).first().isVisible())
  const heroText = (await page.getByRole('heading', { level: 1 }).first().innerText()).replace(/\u00a0/g, ' ')
  log('landing headline localized', /Pause before you pay/.test(heroText), heroText.trim().slice(0, 40))
  const logoOk = await page.evaluate(() => {
    const img = document.querySelector('header img')
    return Boolean(img && img.complete && img.naturalWidth > 0)
  })
  log('brand logo loads', logoOk)
  const hOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  log('no horizontal overflow on 390px', !hOverflow)
  await page.screenshot({ path: 'scripts/landing-mobile.png' })

  // language switch on landing
  await page.getByRole('button', { name: 'हिंदी' }).click()
  await page.waitForTimeout(150)
  const hiHeading = await page.getByRole('heading', { level: 1 }).first().innerText()
  log('landing switches to Hindi', /रुकिए/.test(hiHeading), hiHeading.slice(0, 30))
  await page.getByRole('button', { name: 'English' }).first().click()
  await page.waitForTimeout(150)

  // ---------- login ----------
  await page.getByRole('link', { name: /Get started/i }).first().click()
  await page.waitForURL('**/login')
  await page.getByRole('heading', { name: /Welcome back/i }).waitFor()
  log('login page opens', true)

  await page.locator('#phone').fill(PHONE)
  await page.getByRole('button', { name: /Send code on WhatsApp/i }).click()
  await page.waitForTimeout(700)
  const banner = await page.locator('text=Demo mode: your OTP is').first().innerText()
  const code = banner.match(/(\d{6})/)?.[1]
  log('demo OTP shown on screen', Boolean(code), banner)
  await page.screenshot({ path: 'scripts/login-otp-mobile.png' })

  const boxes = page.locator('input[aria-label^="One-time code"]')
  for (let index = 0; index < 6; index += 1) {
    await boxes.nth(index).fill(code[index])
  }
  await page.waitForURL('**/onboarding', { timeout: 8000 })
  log('OTP verifies and opens onboarding', true)

  // ---------- onboarding ----------
  await page.locator('#name').fill('Kamala Devi')
  await page.getByRole('button', { name: /ಕನ್ನಡ/ }).click()
  await page.getByRole('button', { name: /ಕವಚPause ಪ್ರಾರಂಭಿಸಿ/ }).click()
  await page.waitForURL('**/dashboard', { timeout: 8000 })
  await page.waitForTimeout(800)
  const greeting = await page.locator('h1').first().innerText()
  log('dashboard greeting in Kannada', /ಕಮಲಾ|ಶುಭೋದಯ|ನಮಸ್ಕಾರ|ಶುಭ ಸಂಜೆ/.test(greeting), greeting)
  log('dashboard shows stats', await page.getByText('ರಕ್ಷಿಸಿದ ಹಣ').isVisible())
  log('dashboard has risk meter', await page.getByRole('meter').isVisible())
  await page.screenshot({ path: 'scripts/dashboard-mobile.png' })

  // ---------- digital arrest flow ----------
  await page.getByRole('button', { name: /ಡಿಜಿಟಲ್ ಬಂಧನ/ }).click()
  await page.waitForTimeout(2600)
  const shieldVisible = await page.getByRole('dialog').isVisible().catch(() => false)
  log('digital arrest opens 15s pause shield', shieldVisible)

  if (shieldVisible) {
    log('shield speaks reason', await page.getByText('ನಿಲ್ಲಿಸಿ. ಒಂದು ಉಸಿರು').first().isVisible())
    const shieldOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
    log('no horizontal overflow with shield open', !shieldOverflow)
    const continueDisabled = await page.getByRole('button', { name: /ಹೇಗಿದ್ದರೂ ಮುಂದುವರಿಸಿ/ }).isDisabled()
    log('continue is locked during pause', continueDisabled)
    // Freeze the pulsing glow so the capture is a clean, fully painted frame.
    const dialog = page.getByRole('dialog')
    await dialog.evaluate((el) => {
      el.style.animation = 'none'
      el.style.opacity = '1'
    })
    await page.waitForTimeout(150)
    await page.screenshot({ path: 'scripts/pause-shield-mobile.png' })
    await dialog.evaluate((el) => {
      el.scrollTop = el.scrollHeight
    })
    await page.waitForTimeout(250)
    await page.screenshot({ path: 'scripts/pause-shield-actions-mobile.png' })
    await dialog.evaluate((el) => {
      el.scrollTop = 0
      el.style.animation = ''
      el.style.opacity = ''
    })

    await page.getByRole('button', { name: /ಕುಟುಂಬಕ್ಕೆ ಎಚ್ಚರಿಕೆ ನೀಡಿ/ }).click()
    await page.waitForTimeout(900)
    log('alert family preview appears', await page.getByText(/ಕವಚPause ಎಚ್ಚರಿಕೆ/).isVisible())
    await page.getByRole('button', { name: /ಕರೆ ಕಡಿತಗೊಳಿಸಿ/ }).click()
    await page.waitForTimeout(600)
    log('cancel payment screen', await page.getByText(/ಪಾವತಿ ರದ್ದಾಗಿದೆ/).first().isVisible())
    await page.getByRole('button', { name: /ಮುಖಪುಟಕ್ಕೆ/ }).click()
    await page.waitForTimeout(900)
  }

  // ---------- language switch to English ----------
  await page.getByRole('button', { name: 'English' }).first().click()
  await page.waitForTimeout(400)
  log('app language switches to English', /Good (morning|afternoon|evening)/.test(await page.locator('h1').first().innerText()))

  // ---------- safe payment (Nandini) ----------
  await page.getByRole('button', { name: /Milk parlour/ }).click()
  await page.waitForTimeout(2200)
  await page.getByRole('button', { name: /Continue to UPI PIN/ }).click()
  await page.waitForTimeout(700)
  const pinVisible = await page.getByText('Enter UPI PIN').first().isVisible()
  log('safe payment reaches UPI PIN', pinVisible)
  if (pinVisible) {
    for (const digit of ['1', '2', '3', '4']) await page.getByRole('button', { name: digit, exact: true }).click()
    await page.getByRole('button', { name: /^Pay/ }).click()
    await page.waitForTimeout(700)
    log('payment receipt shown', await page.getByText('Payment complete').first().isVisible())
    await page.getByRole('button', { name: /Back to home/ }).click()
    await page.waitForTimeout(600)
  }

  // ---------- QR trap new-payee cool-off ----------
  await page.getByRole('button', { name: /QR collect trap/ }).click()
  await page.waitForTimeout(2500)
  log('QR trap raises shield', await page.getByRole('dialog').isVisible().catch(() => false))
  await page.getByRole('button', { name: /End Call & Cancel Payment/ }).click()
  await page.waitForTimeout(600)

  // ---------- settings: add contact ----------
  await page.getByRole('link', { name: 'Settings' }).first().click()
  await page.waitForURL('**/settings')
  await page.locator('#contacts').scrollIntoViewIfNeeded()
  await page.locator('label:has-text("Name") input').last().fill('Priya')
  await page.locator('label:has-text("Relation") input').last().fill('Daughter')
  await page.locator('label:has-text("Phone number") input').last().fill('9880012345')
  await page.getByRole('button', { name: /Add contact/ }).click()
  await page.waitForTimeout(900)
  log('contact saved', await page.getByText('9880012345').first().isVisible())
  await page.screenshot({ path: 'scripts/settings-mobile.png' })

  // wake word honesty note
  log('wake word honest note visible', await page.getByText(/cannot listen while the phone is locked/i).isVisible())

  // accessibility
  const accessibility = page.locator('section', { hasText: 'Text size' })
  await accessibility.getByRole('button', { name: 'Large', exact: true }).click()
  await page.waitForTimeout(600)
  const textSize = await page.evaluate(() => document.documentElement.dataset.textSize)
  log('large text setting applied', textSize === 'large', textSize)
  await page.screenshot({ path: 'scripts/settings-accessibility-mobile.png' })
  await accessibility.getByRole('button', { name: 'Normal', exact: true }).click()

  // ---------- practice ----------
  await page.getByRole('link', { name: 'Practice' }).first().click()
  await page.waitForURL('**/practice')
  await page.getByRole('button', { name: /Start practice/ }).click()
  await page.waitForTimeout(1200)
  await page.getByRole('button', { name: /Say “stop”/ }).click()
  await page.waitForTimeout(400)
  log('practice drill gives feedback', await page.getByText(/You stopped the scam/).isVisible())
  await page.screenshot({ path: 'scripts/practice-mobile.png' })

  // ---------- profile ----------
  await page.getByRole('link', { name: 'Profile' }).first().click()
  await page.waitForURL('**/profile')
  log('profile shows read-only phone', (await page.locator('#profile-phone').inputValue()) === `+91${PHONE}`)
  log('profile shows weekly summary', await page.getByText('Weekly family summary').isVisible())

  // ---------- auth guard ----------
  await context.clearCookies()
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' })
  await page.waitForURL('**/login', { timeout: 6000 })
  log('logged-out dashboard redirects to login', true)

  // ---------- desktop landing ----------
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const desktopPage = await desktop.newPage()
  desktopPage.on('pageerror', (error) => errors.push(`desktop pageerror: ${error.message}`))
  await desktopPage.goto(BASE, { waitUntil: 'networkidle' })
  await desktopPage.waitForTimeout(600)
  log('desktop landing renders', await desktopPage.getByRole('heading', { level: 1 }).isVisible())
  log('desktop nav links visible', await desktopPage.getByRole('link', { name: 'How it works' }).isVisible())
  await desktopPage.screenshot({ path: 'scripts/landing-desktop.png', fullPage: false })
  await desktop.close()
  await page.screenshot({ path: 'scripts/login-mobile.png' })
} catch (error) {
  console.error('SMOKE ERROR:', error.message)
  results.push({ name: 'smoke script', ok: false, detail: error.message })
  await page.screenshot({ path: 'scripts/failure.png' }).catch(() => {})
} finally {
  console.log('\n--- console errors ---')
  console.log(errors.length ? errors.join('\n') : 'none')
  console.log(`\n${results.filter((r) => r.ok).length}/${results.length} checks passed`)
  await browser.close()
  if (results.some((r) => !r.ok) || errors.length) process.exitCode = 1
}
