import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar/Navbar';
import Landing from './pages/Landing';
import Problems from './pages/Problems';
import EditorPage from './pages/EditorPage';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import Contest from './pages/Contest';
import Login from './pages/Login';
import Signup from './pages/Signup';
import './styles/global.css';

// Auth Context
export const AuthContext = createContext(null);
export const ThemeContext = createContext(null);

export const useAuth = () => useContext(AuthContext);
export const useTheme = () => useContext(ThemeContext);

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cm_user')); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('cm_token'));
  const [theme, setTheme] = useState(() => localStorage.getItem('cm_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cm_theme', theme);
  }, [theme]);

  const login = (userData, tokenData) => {
    setUser(userData);
    setToken(tokenData);
    localStorage.setItem('cm_user', JSON.stringify(userData));
    localStorage.setItem('cm_token', tokenData);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('cm_user');
    localStorage.removeItem('cm_token');
  };

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <Router>
          <Navbar />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: 'var(--white)',
                color: 'var(--gray-800)',
                border: '1px solid var(--gray-200)',
                borderRadius: '10px',
                boxShadow: 'var(--shadow-lg)',
                fontFamily: 'var(--font-body)',
                fontSize: '14px',
              },
            }}
          />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/problems" element={<Problems />} />
            <Route path="/problems/:id" element={<ProtectedRoute><EditorPage /></ProtectedRoute>} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/profile/:username" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/contest" element={<ProtectedRoute><Contest /></ProtectedRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ThemeContext.Provider>
    </AuthContext.Provider>
  );
}
