
import { create } from 'zustand'

interface ChatState {
    activeChats: string[] // List of user IDs
    minimizedChats: string[]

    openChat: (userId: string) => void
    closeChat: (userId: string) => void
    minimizeChat: (userId: string) => void
    maximizeChat: (userId: string) => void
}

export const useChatStore = create<ChatState>((set) => ({
    activeChats: [],
    minimizedChats: [],

    openChat: (userId) => set((state) => {
        if (state.activeChats.includes(userId)) return state
        // Limit to 3 active chats for UI reasons
        const newChats = [...state.activeChats, userId].slice(-3)
        return { activeChats: newChats, minimizedChats: state.minimizedChats.filter(id => id !== userId) }
    }),

    closeChat: (userId) => set((state) => ({
        activeChats: state.activeChats.filter(id => id !== userId),
        minimizedChats: state.minimizedChats.filter(id => id !== userId)
    })),

    minimizeChat: (userId) => set((state) => ({
        minimizedChats: [...state.minimizedChats, userId]
    })),

    maximizeChat: (userId) => set((state) => ({
        minimizedChats: state.minimizedChats.filter(id => id !== userId)
    }))
}))
