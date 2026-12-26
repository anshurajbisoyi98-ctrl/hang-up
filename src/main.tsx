import '@fontsource-variable/anek-devanagari/standard.css'
import '@fontsource-variable/anek-latin/standard.css'
import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/noto-sans-devanagari'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './style.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
