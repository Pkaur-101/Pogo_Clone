import { useState } from 'react'
import Dashboard from './components/Dashboard.jsx'
import TileMatchGame from './components/TileMatchGame.jsx'
import CardFlipGame from './components/CardFlipGame.jsx'

export default function App() {
  const [view, setView] = useState('dashboard') // 'dashboard' | 'tilematch' | 'cardflip'

  if (view === 'tilematch') return <TileMatchGame onBack={() => setView('dashboard')} />
  if (view === 'cardflip')  return <CardFlipGame  onBack={() => setView('dashboard')} />
  return <Dashboard onPlay={setView} />
}
