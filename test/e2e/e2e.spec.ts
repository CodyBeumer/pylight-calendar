import path from 'node:path'
import { spawn, type ChildProcess } from 'node:child_process'
import {
  type ElectronApplication,
  type Page,
  type JSHandle,
  expect,
  test,
  _electron as electron,
} from '@playwright/test'
import type { BrowserWindow } from 'electron'

const root = path.resolve(import.meta.dirname, '..', '..')
let electronApp: ElectronApplication
let page: Page
let xvfbProcess: ChildProcess | undefined
let appClosed = false

function startXvfbOnLinux(): Promise<void> {
  if (process.platform !== 'linux' || process.env.DISPLAY) {
    return Promise.resolve()
  }

  return new Promise((resolve, reject) => {
    xvfbProcess = spawn('Xvfb', [':99', '-screen', '0', '1280x720x24', '-ac'], {
      stdio: 'ignore',
      detached: true,
    })

    xvfbProcess.once('error', reject)

    setTimeout(() => {
      process.env.DISPLAY = ':99'
      resolve()
    }, 500)
  })
}

test.beforeAll(async () => {
  test.setTimeout(30000)
  await startXvfbOnLinux()

  electronApp = await electron.launch({
    args: ['.', '--no-sandbox'],
    cwd: root,
    env: { ...process.env, NODE_ENV: 'development' },
  })
  page = await electronApp.firstWindow()

  const mainWin: JSHandle<BrowserWindow> = await electronApp.browserWindow(page)
  await mainWin.evaluate(async (win) => {
    win.webContents.executeJavaScript('console.log("Execute JavaScript with e2e testing.")')
  })
})

test.afterAll(async () => {
  if (page && !page.isClosed()) {
    await page.screenshot({ path: 'test/screenshots/e2e.png' })
    await page.close()
  }

  if (electronApp && !appClosed) {
    await electronApp.close()
  }

  if (xvfbProcess?.pid) {
    process.kill(-xvfbProcess.pid)
    xvfbProcess = undefined
  }
})

test.describe('[electron-vite-react] e2e tests', () => {
  test('startup', async () => {
    const title = await page.title()
    expect(title).toBe('Electron + Vite + React')
  })

  test('should be home page is load correctly', async () => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Modern starter, cleaner rhythm, unified visual language.',
    )
  })

  test('should be count button can click', async () => {
    const countButton = await page.$('button:has-text("Increment counter")')
    const countValue = await page.$('div.text-5xl')

    const valueBeforeClick = await countValue?.textContent()
    expect(valueBeforeClick).toBe('0')

    await countButton?.click()

    const valueAfterClick = await countValue?.textContent()
    expect(valueAfterClick).toBe('1')
  })

  test('sidebar navigates to the settings page', async () => {
    await page.getByRole('button', { name: 'Settings' }).click()

    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
    await expect(page.getByText('Counter demo')).toHaveCount(0)
  })

  test('quit button closes the app', async () => {
    const closed = electronApp.waitForEvent('close')
    await page.getByRole('button', { name: 'Quit app' }).click()
    await closed
    appClosed = true
  })
})
