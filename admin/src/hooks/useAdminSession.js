import { useCallback, useEffect, useState } from 'react'
import { clearToken, getCurrentUser, getToken, login, logout } from '../services/api'

export default function useAdminSession() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    if (!getToken()) {
      setAuthReady(true)
      return
    }
    getCurrentUser()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setAuthReady(true))
  }, [])

  async function handleLogin(email, password) {
    setUser(await login(email, password))
  }

  const handleLogout = useCallback(async () => {
    try { await logout() } catch { clearToken() }
    setUser(null)
  }, [])

  return { user, setUser, authReady, handleLogin, handleLogout }
}