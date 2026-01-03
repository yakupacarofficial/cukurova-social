
'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '@/stores/auth-store'

interface SocketContextType {
    socket: Socket | null
    onlineUsers: Set<string>
    isConnected: boolean
}

const SocketContext = createContext<SocketContextType>({
    socket: null,
    onlineUsers: new Set(),
    isConnected: false,
})

export const useSocket = () => useContext(SocketContext)

export function SocketProvider({ children }: { children: React.ReactNode }) {
    const { session } = useAuthStore() // Assuming session has the token
    const [socket, setSocket] = useState<Socket | null>(null)
    const [isConnected, setIsConnected] = useState(false)
    const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set())

    useEffect(() => {
        if (!session?.accessToken) {
            if (socket) {
                socket.disconnect()
                setSocket(null)
                setIsConnected(false)
                setOnlineUsers(new Set())
            }
            return
        }

        const socketUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3001'

        const socketInstance = io(socketUrl, {
            auth: {
                token: session.accessToken,
            },
            reconnection: true,
        })

        socketInstance.on('connect', () => {
            console.log('Socket connected')
            setIsConnected(true)
        })

        socketInstance.on('disconnect', () => {
            console.log('Socket disconnected')
            setIsConnected(false)
        })

        socketInstance.on('initial_online_users', (users: string[]) => {
            setOnlineUsers(new Set(users))
        })

        socketInstance.on('user_status', ({ userId, status }: { userId: string, status: 'online' | 'offline' }) => {
            setOnlineUsers(prev => {
                const newSet = new Set(prev)
                if (status === 'online') {
                    newSet.add(userId)
                } else {
                    newSet.delete(userId)
                }
                return newSet
            })
        })

        setSocket(socketInstance)

        return () => {
            socketInstance.disconnect()
        }
    }, [session?.accessToken])

    return (
        <SocketContext.Provider value={{ socket, onlineUsers, isConnected }}>
            {children}
        </SocketContext.Provider>
    )
}
