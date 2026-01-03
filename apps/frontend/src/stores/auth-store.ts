import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Session } from '@/types'
import { api } from '@/lib/api'

interface AuthState {
    user: User | null
    session: Session | null
    isLoading: boolean
    isInitialized: boolean

    // Actions
    setUser: (user: User | null) => void
    setSession: (session: Session | null) => void
    login: (email: string, password: string) => Promise<void>
    register: (email: string, password: string, name?: string) => Promise<{ message: string }>
    logout: () => void
    refreshSession: () => Promise<void>
    initialize: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            session: null,
            isLoading: false,
            isInitialized: false,

            setUser: (user) => set({ user }),
            setSession: (session) => set({ session }),

            login: async (email, password) => {
                set({ isLoading: true })
                try {
                    const response = await api<{ user: User; session: Session }>('/auth/login', {
                        method: 'POST',
                        body: { email, password },
                    })
                    set({ user: response.user, session: response.session })
                } finally {
                    set({ isLoading: false })
                }
            },

            register: async (email, password, name) => {
                set({ isLoading: true })
                try {
                    const response = await api<{ message: string }>('/auth/register', {
                        method: 'POST',
                        body: { email, password, name },
                    })
                    return response
                } finally {
                    set({ isLoading: false })
                }
            },

            logout: () => {
                set({ user: null, session: null })
            },

            refreshSession: async () => {
                const { session } = get()
                if (!session?.refreshToken) return

                try {
                    const newSession = await api<Session>('/auth/refresh', {
                        method: 'POST',
                        body: { refreshToken: session.refreshToken },
                    })
                    set({ session: newSession })
                } catch {
                    set({ user: null, session: null })
                }
            },

            initialize: () => {
                set({ isInitialized: true })
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({ user: state.user, session: state.session }),
        }
    )
)
