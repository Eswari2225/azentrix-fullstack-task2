import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On mount: validate stored token against /api/auth/me
  useEffect(() => {
    const token = localStorage.getItem('azentrix_token')
    if (!token) {
      setLoading(false)
      return
    }
    axios
      .get(`${BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setUser(res.data.user || res.data)
      })
      .catch(() => {
        localStorage.removeItem('azentrix_token')
        localStorage.removeItem('azentrix_user')
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback((token, userData) => {
    localStorage.setItem('azentrix_token', token)
    localStorage.setItem('azentrix_user', JSON.stringify(userData))
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('azentrix_token')
    localStorage.removeItem('azentrix_user')
    setUser(null)
  }, [])

  const register = useCallback(async (name, email, password, role = 'member') => {
    const { data } = await axios.post(`${BASE_URL}/auth/register`, {
      name,
      email,
      password,
      role,
    })
    const { token, user: userData } = data
    login(token, userData)
    return userData
  }, [login])

  const isAuthenticated = Boolean(user)
  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider
      value={{ user, loading, isAuthenticated, isAdmin, login, logout, register }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
