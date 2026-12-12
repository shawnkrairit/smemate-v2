import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

// Lets CSS hand page-entry motion over to view transitions where supported.
if (document.startViewTransition) document.documentElement.classList.add('has-vt')
import { StoreProvider } from './store'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
)
