import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
// Registers the active A/B experiments before anything renders.
import './lib/experiments.ts'

createRoot(document.getElementById("root")!).render(<App />);
