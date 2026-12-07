import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Nav from './components/Nav'
import Dashboard from './components/Dashboard'
import Analysis from './components/Analysis'
import Community from './components/Community'
import Settings from './components/Settings'
import axios from 'axios'
import { useTheme } from "./hooks/useTheme";

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
}, (error) => {
  return Promise.reject(error);
})

function App() {

  useTheme(); // applies saved theme to <html> on every page load

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col lg:flex-row">
        <Nav />
        <div className="min-w-0 flex-1">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/community" element={<Community />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App