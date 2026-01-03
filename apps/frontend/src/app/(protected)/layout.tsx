'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { Header } from '@/components/layout/header'
import { ChatContainer } from '@/components/chat/chat-container'

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const { user, session, isInitialized, initialize } = useAuthStore()

    useEffect(() => {
        initialize()
    }, [initialize])

    useEffect(() => {
        if (isInitialized && !session) {
            router.push('/login')
        }
    }, [isInitialized, session, router])

    if (!isInitialized) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <svg className="animate-spin h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            </div>
        )
    }

    if (!session) {
        return null
    }

    return (
        <>
            <Header />
            {children}
            <ChatContainer />
        </>
    )
}
