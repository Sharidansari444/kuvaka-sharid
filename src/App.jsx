import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Toaster } from 'react-hot-toast'

// Components
import Login from './components/auth/Login'
import OtpVerification from './components/auth/OtpVerification'
import Dashboard from './components/dashboard/Dashboard'
import Chatroom from './components/chatroom/Chatroom'
import ThemeToggle from './components/ui/ThemeToggle'

// Context
import { ThemeProvider, useTheme } from './contexts/ThemeContext'

// Hooks
import { useAuthPersistence } from './hooks/useAuthPersistence'

function AppContent() {
  const { isAuthenticated } = useSelector((state) => state.auth)
  const { colors } = useTheme()
  
  // Use auth persistence hook for session management
  useAuthPersistence()

  return (
    <div className={`min-h-screen w-full ${colors.primary} transition-all duration-300 ease-in-out font-inter antialiased p-4 md:p-6 lg:p-8`}>
      
      {/* Theme Toggle Button - Fixed Position */}
      <ThemeToggle className="fixed top-4 right-4 z-50" />

      {/* Main content area */}
      <main className="relative w-full h-full">
        <Routes>
          <Route
            path="/"
            element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />}
          />
          <Route path="/verify-otp" element={<OtpVerification />} />
          <Route
            path="/dashboard"
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/" />}
          />
          <Route
            path="/dashboard/chat/:id"
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/" />}
          />

        </Routes>
      </main>

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--toast-bg)',
            color: 'var(--toast-color)',
            border: '1px solid var(--toast-border)',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#ffffff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
        }}
      />
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}

export default App
