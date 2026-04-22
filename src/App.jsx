import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage  from './pages/LoginPage'
import SetupPage  from './pages/SetupPage'
import HomePage   from './pages/HomePage'
import ChatPage   from './pages/ChatPage'
import './styles/global.css'

const App = () => (
  <BrowserRouter basename="/arko">
    <Routes>
      <Route path="/"      element={<LoginPage />} />
      <Route path="/setup" element={<SetupPage />} />
      <Route path="/home"  element={<HomePage />} />
      <Route path="/chat"  element={<ChatPage />} />
      <Route path="*"      element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
)

export default App
