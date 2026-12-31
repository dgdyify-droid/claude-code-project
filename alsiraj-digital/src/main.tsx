import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/base.css'
import './styles/components.css'
import './styles/screens.css'
import { App } from './App'
import { loadBrandFont } from './lib/brandFont'
loadBrandFont()
createRoot(document.getElementById('root')!).render(<App />)
