import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// import './index.css' // <-- REMOVE THIS LINE! (We deleted this file to fix conflicts)
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)