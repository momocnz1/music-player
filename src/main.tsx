import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import MusicPlayer from './components/MusicPlayer.tsx'

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <div className="h-full bg-white/40 backdrop-blur-md p-4">
      <h1 className="text-xl font-bold mb-3">Music Player</h1>
      <MusicPlayer />
    </div>
  </StrictMode>,
)
