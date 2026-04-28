import { create } from 'zustand'
import api, { setAuthToken } from '../lib/api'
import { connectSocket, disconnectSocket } from '../lib/socket'

const tokenKey = 'auction-auth-token'
const userKey = 'auction-auth-user'

const savedToken = localStorage.getItem(tokenKey)
const savedUser = localStorage.getItem(userKey)

if (savedToken) {
  setAuthToken(savedToken)
}

export const useAuthStore = create((set, get) => ({
  token: savedToken || '',
  user: savedUser ? JSON.parse(savedUser) : null,
  isLoading: false,
  error: '',
  login: async (credentials) => {
    set({ isLoading: true, error: '' })

    try {
      const { data } = await api.post('/auth/login', credentials)
      setAuthToken(data.token)
      localStorage.setItem(tokenKey, data.token)
      localStorage.setItem(userKey, JSON.stringify(data.user))
      connectSocket(data.token)
      set({ token: data.token, user: data.user, isLoading: false })
      return data.user
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed'
      set({ error: message, isLoading: false })
      throw error
    }
  },
  restoreSession: async () => {
    const token = get().token

    if (!token) {
      return null
    }

    try {
      setAuthToken(token)
      const { data } = await api.get('/auth/me')
      localStorage.setItem(userKey, JSON.stringify(data.user))
      connectSocket(token)
      set({ user: data.user })
      return data.user
    } catch (error) {
      get().logout()
      return null
    }
  },
  logout: () => {
    disconnectSocket()
    setAuthToken('')
    localStorage.removeItem(tokenKey)
    localStorage.removeItem(userKey)
    set({ token: '', user: null, error: '', isLoading: false })
  },
}))
