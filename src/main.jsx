import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

// Recover cleanly once if a stale cached HTML references a removed hashed chunk after a deploy.
// Guarded by sessionStorage so it can never cause an infinite reload loop.
const CHUNK_RELOAD_KEY = 'todo_sync_chunk_reload_v1'
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    try {
      if (sessionStorage.getItem(CHUNK_RELOAD_KEY) === '1') return
      sessionStorage.setItem(CHUNK_RELOAD_KEY, '1')
    } catch {
      return
    }
    event.preventDefault()
    const clearAndReload = async () => {
      try {
        if ('caches' in window) {
          const keys = await caches.keys()
          await Promise.all(keys.map((k) => caches.delete(k)))
        }
      } catch {}
      window.location.reload()
    }
    clearAndReload()
  })

  // Clear the one-shot guard once the app boots successfully
  window.addEventListener('load', () => {
    setTimeout(() => {
      try {
        sessionStorage.removeItem(CHUNK_RELOAD_KEY)
      } catch {}
    }, 3000)
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary
      name="To-Do Sync"
      reloadLabel="Reload App"
      onGoHome={() => {
        try {
          if ('caches' in window) {
            caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {})
          }
        } catch {}
        window.location.reload()
      }}
    >
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
