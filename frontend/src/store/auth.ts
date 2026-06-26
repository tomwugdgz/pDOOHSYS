import { useSyncExternalStore } from 'react'

export interface AuthUser {
  id: number
  username: string
  role: string
  displayName: string
  permissions?: string[]
}

interface AuthState {
  token: string | null
  user: AuthUser | null
}

const STORAGE_KEY = 'aipdooh_auth_v1'

function load(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { token: null, user: null }
    return JSON.parse(raw)
  } catch {
    return { token: null, user: null }
  }
}

let state: AuthState = load()
const listeners = new Set<() => void>()

function emit() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

export const authStore = {
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  getSnapshot() {
    return state
  },
  set(token: string, user: AuthUser) {
    state = { token, user }
    localStorage.setItem('aipdooh_token', token)
    emit()
  },
  clear() {
    state = { token: null, user: null }
    localStorage.removeItem('aipdooh_token')
    localStorage.removeItem('aipdooh_user')
    emit()
  },
}

export function useAuth() {
  const s = useSyncExternalStore(authStore.subscribe, authStore.getSnapshot, authStore.getSnapshot)
  return s
}
