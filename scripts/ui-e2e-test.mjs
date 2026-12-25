import { chromium } from 'playwright'

const origin = process.env.WEB_BASE_URL ?? 'http://127.0.0.1:5173'
const email = process.env.BOOTSTRAP_ADMIN_EMAIL ?? 'admin@unirezerv.local'
const password = process.env.BOOTSTRAP_ADMIN_PASSWORD
if (!password) throw new Error('BOOTSTRAP_ADMIN_PASSWORD is required')

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' })
  await page.locator('input[type="email"]').fill(email)
  await page.locator('input[type="password"]').fill(password)
  await page.locator('button[type="submit"]').click()
  await page.waitForURL(/\/admin(?:$|\/)/, { timeout: 15000 })

  const checks = [
    ['/admin/halls', 'Yeni zal əlavə et'],
    ['/admin/users', 'Yeni istifadəçi yarat'],
    ['/admin/priority', 'Dinamik rollar və icazələr'],
    ['/admin/calendar', 'Təqvim'],
    ['/admin/tasks', 'Yeni tapşırıq təyin et'],
    ['/admin/requests', '24 saatlıq dəyişiklik müraciətləri'],
    ['/admin/settings', 'Audit tarixçəsi'],
  ]
  for (const [path, expected] of checks) {
    await page.goto(origin + path, { waitUntil: 'domcontentloaded' })
    await page.getByText(expected, { exact: false }).first().waitFor({ state: 'visible', timeout: 15000 })
  }
  console.log('UniRezerv browser E2E passed: admin login, hall/user/role management, calendar, task board, change requests and audit page.')
} finally {
  await browser.close()
}
