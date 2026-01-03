'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar } from '@/components/ui/avatar'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import type { User } from '@/types'

import { useSocket } from '@/providers/socket-provider'
import { useChatStore } from '@/stores/chat-store'

export function RightSidebar() {
    const { session, user: currentUser } = useAuthStore()
    const { onlineUsers } = useSocket()
    const { openChat } = useChatStore()
    const [users, setUsers] = useState<User[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    useEffect(() => {
        const fetchUsers = async () => {
            if (!session) return
            try {
                setIsLoading(true)
                const data = await api<User[]>('/users', {
                    token: session.accessToken,
                })
                // Filter out current user from the list
                setUsers(data.filter(u => u.id !== currentUser?.id))
            } catch (error) {
                console.error('Failed to fetch users:', error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchUsers()
    }, [session, currentUser])

    const filteredUsers = users.filter(user =>
        (user.name || user.email).toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="hidden lg:block w-80 shrink-0 sticky top-20 h-[calc(100vh-5rem)]">
            <Card className="h-full flex flex-col">
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-semibold">Kullanıcılar</CardTitle>
                    <div className="relative mt-2">
                        <input
                            type="text"
                            placeholder="Kullanıcı ara..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-muted/50 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                    </div>
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto custom-scrollbar p-3 pt-0 space-y-3">
                    {isLoading ? (
                        <div className="text-center py-4 text-muted-foreground text-sm">
                            Yükleniyor...
                        </div>
                    ) : filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                            <button
                                key={user.id}
                                onClick={() => openChat(user.id)}
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group text-left"
                            >
                                <div className="relative">
                                    <Avatar
                                        src={user.avatarUrl}
                                        alt={user.name || user.email}
                                        size="sm"
                                    />
                                    <div className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background transition-colors ${onlineUsers.has(user.id) ? 'bg-green-500' : 'bg-zinc-500/50'
                                        }`} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium truncate">
                                        {user.name || 'Anonim Kullanıcı'}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {user.department || user.email}
                                    </p>
                                </div>
                                <div className="text-muted-foreground group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100">
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="text-center py-4 text-muted-foreground text-sm">
                            Kullanıcı bulunamadı.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
