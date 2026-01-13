import { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard'
import './styles/global.css'

function App() {
  const [apiStatus, setApiStatus] = useState<string>('checking...')

  useEffect(() => {
    // Check API health on mount
    fetch('http://localhost:8000/health')
      .then(res => res.json())
      .then(data => setApiStatus(data.status))
      .catch(() => setApiStatus('offline'))
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <h1>🏘️ Trading Village</h1>
        <span className={`api-status ${apiStatus === 'healthy' ? 'online' : 'offline'}`}>
          API: {apiStatus}
        </span>
      </header>
      <Dashboard />
    </div>
  )
}

export default App
