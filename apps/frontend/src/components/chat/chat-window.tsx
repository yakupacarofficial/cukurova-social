
'use client'

import { useState, useEffect, useRef } from 'react'
import { useSocket } from '@/providers/socket-provider'
import { useChatStore } from '@/stores/chat-store'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import type { User } from '@/types'

interface Message {
    id: string
    from: string
    content: string
    timestamp: string
}

interface ChatWindowProps {
    userId: string
}

export function ChatWindow({ userId }: ChatWindowProps) {
    const { socket } = useSocket()
    const { user: currentUser, session } = useAuthStore()
    const { closeChat, minimizeChat, minimizedChats, maximizeChat } = useChatStore()
    const [recipient, setRecipient] = useState<User | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [inputValue, setInputValue] = useState('')
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const isMinimized = minimizedChats.includes(userId)

    useEffect(() => {
        if (!session?.accessToken) return

        // Fetch recipient info
        api<User>(`/users/${userId}`, { token: session.accessToken })
            .then(setRecipient)
            .catch(console.error)

        // Fetch message history
        if (currentUser?.id) {
            api<any[]>(`/chat/messages/${userId}`, { token: session.accessToken })
                .then(history => {
                    const mappedMessages = history.map(m => ({
                        id: m.id,
                        from: m.senderId,
                        content: m.content,
                        timestamp: m.createdAt
                    }))
                    setMessages(mappedMessages)
                    scrollToBottom()
                })
                .catch(console.error)
        }
    }, [userId, currentUser?.id, session?.accessToken])

    useEffect(() => {
        if (!socket) return

        const handleMessage = (msg: Message) => {
            if (msg.from === userId || msg.from === currentUser?.id) {
                setMessages(prev => [...prev, msg])
                scrollToBottom()
            }
        }

        socket.on('private_message', handleMessage)

        return () => {
            socket.off('private_message', handleMessage)
        }
    }, [socket, userId, currentUser?.id])

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
        }, 100)
    }

    const handleSend = (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!inputValue.trim() || !socket || !currentUser) return

        socket.emit('private_message', {
            to: userId,
            content: inputValue
        })

        // Optimistic append is handled by the socket event listener which receives the message back from server
        // But for better latency feeling we could append locally too.
        // For now relying on server echo is safer for consistency.

        setInputValue('')
    }

    if (!recipient) return null

    if (isMinimized) {
        return (
            <div className="w-48 bg-card border border-border shadow-lg rounded-t-lg overflow-hidden cursor-pointer"
                onClick={() => maximizeChat(userId)}>
                <div className="bg-primary/10 p-2 px-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-green-500" />
                        <span className="text-sm font-medium truncate">{recipient.name?.split(' ')[0]}</span>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="w-80 h-96 bg-card border border-border shadow-xl rounded-t-lg flex flex-col">
            {/* Header */}
            <div className="p-3 border-b flex items-center justify-between bg-muted/30 rounded-t-lg">
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => minimizeChat(userId)}>
                    <Avatar src={recipient.avatarUrl} alt={recipient.name || 'User'} size="sm" />
                    <div>
                        <p className="text-sm font-semibold leading-none">{recipient.name}</p>
                        <p className="text-xs text-muted-foreground">{recipient.department}</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => minimizeChat(userId)}>
                        <span className="sr-only">Minimize</span>
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" /></svg>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-destructive/20 hover:text-destructive" onClick={() => closeChat(userId)}>
                        <span className="sr-only">Close</span>
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </Button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar bg-background/50">
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
                        <p className="text-sm">Mesajlaşmaya başla</p>
                    </div>
                )}
                {messages.map((msg, idx) => {
                    const isMe = msg.from === currentUser?.id
                    return (
                        <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${isMe
                                ? 'bg-primary text-primary-foreground rounded-tr-none'
                                : 'bg-muted rounded-tl-none'
                                }`}>
                                <p className="break-words">{msg.content}</p>
                            </div>
                        </div>
                    )
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-3 border-t bg-muted/30">
                <div className="flex gap-2">
                    <input
                        className="flex-1 bg-background rounded-full px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Bir mesaj yaz..."
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                    />
                    <Button type="submit" size="icon" className="h-9 w-9 rounded-full" disabled={!inputValue.trim()}>
                        <svg className="h-4 w-4 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </Button>
                </div>
            </form>
        </div>
    )
}
