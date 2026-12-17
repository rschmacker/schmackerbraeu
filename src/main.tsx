import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
// Schriften liegen in der App, es wird nichts von Google geladen
import '@fontsource/special-elite/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-500.css'
import '@fontsource/ibm-plex-sans/latin-600.css'
import './theme.css'
import './app.css'
import App from './App.tsx'
import BatchScreen from './screens/BatchScreen.tsx'
import HomeScreen from './screens/HomeScreen.tsx'

// Service Worker nur in der fertigen App, beim Entwickeln würde er stören
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL
    navigator.serviceWorker
      .register(`${base}sw.js`, { scope: base })
      .then((registration) => {
        // Auch nach einer neuen Version schauen, wenn die App wieder nach vorne kommt
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') registration.update().catch(() => {})
        })
      })
      .catch(() => {}) // geht nicht (z. B. privates Fenster): App braucht dann Internet
  })
}

// Der Seitenpfad steht hinter einem "#" (…/schmackerbraeu/#/sud/…). GitHub Pages kennt nur
// index.html, so gibt es beim Neuladen einer Unterseite keinen Fehler 404.
const router = createHashRouter([
  {
    element: <App />,
    children: [
      { path: '/', element: <HomeScreen /> },
      { path: '/sud/:id', element: <BatchScreen /> },
      { path: '*', element: <HomeScreen /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
