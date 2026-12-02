import SEO from './components/SEO'
import QuoteWidget from './components/QuoteWidget'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'


// Compatibilità con i precedenti URL HashRouter
if (window.location.hash.startsWith('#/')) {
  window.history.replaceState(
    null, '',
    window.location.hash.slice(1)
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <><SEO /><App /><QuoteWidget /></>
  </StrictMode>,
)


requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    document.getElementById('lm-boot-screen')?.remove()
  })
})
