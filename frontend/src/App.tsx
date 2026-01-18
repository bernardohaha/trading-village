import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import TradesPage from './pages/TradesPage'
import AppLayout from './components/layout/AppLayout'
import './styles/global.css'

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/trades" element={<TradesPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}

export default App
