import { afterEach, describe, expect, it, vi } from 'vitest'

const platformDescriptor = Object.getOwnPropertyDescriptor(process, 'platform')!
const originalAppRoot = process.env.APP_ROOT
const originalVitePublic = process.env.VITE_PUBLIC

afterEach(() => {
  Object.defineProperty(process, 'platform', platformDescriptor)
  if (originalAppRoot === undefined) delete process.env.APP_ROOT
  else process.env.APP_ROOT = originalAppRoot
  if (originalVitePublic === undefined) delete process.env.VITE_PUBLIC
  else process.env.VITE_PUBLIC = originalVitePublic
  vi.doUnmock('electron')
  vi.doUnmock('../electron/main/update')
  vi.resetModules()
})

describe('main window', () => {
  it.each([
    { platform: 'linux', fullscreen: true, removeMenu: true },
    { platform: 'darwin', fullscreen: false, removeMenu: false },
  ])('configures the window on $platform', async ({ platform, fullscreen, removeMenu }) => {
    Object.defineProperty(process, 'platform', { value: platform, configurable: true })
    const removeMenuMock = vi.fn()
    const quitMock = vi.fn()
    const ipcOnMock = vi.fn()
    const browserWindowMock = vi.fn(function () {
      return {
        removeMenu: removeMenuMock,
        loadURL: vi.fn(),
        loadFile: vi.fn(),
        webContents: {
          on: vi.fn(),
          setWindowOpenHandler: vi.fn(),
          openDevTools: vi.fn(),
        },
      }
    })

    vi.doMock('electron', () => ({
      app: {
        requestSingleInstanceLock: () => true,
        whenReady: () => Promise.resolve(),
        on: vi.fn(),
        quit: quitMock,
      },
      BrowserWindow: browserWindowMock,
      shell: { openExternal: vi.fn() },
      ipcMain: { handle: vi.fn(), on: ipcOnMock },
    }))
    vi.doMock('../electron/main/update', () => ({ update: vi.fn() }))

    await import('../electron/main/index')

    expect(browserWindowMock).toHaveBeenCalledWith(expect.objectContaining({ fullscreen }))
    expect(removeMenuMock).toHaveBeenCalledTimes(removeMenu ? 1 : 0)
    const quitHandler = ipcOnMock.mock.calls.find(([channel]) => channel === 'quit-app')?.[1]
    expect(quitHandler).toBeTypeOf('function')
    quitHandler()
    expect(quitMock).toHaveBeenCalledOnce()
  })
})