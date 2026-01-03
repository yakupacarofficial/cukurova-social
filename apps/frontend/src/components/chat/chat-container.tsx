
'use client'

import { useChatStore } from '@/stores/chat-store'
import { ChatWindow } from './chat-window'
import { useAuthStore } from '@/stores/auth-store'

export function ChatContainer() {
    const { activeChats } = useChatStore()
    const { session } = useAuthStore()

    if (!session || activeChats.length === 0) return null

    return (
        <div className="fixed bottom-0 right-4 flex items-end gap-4 z-50 pointer-events-none">
            {/* Inner container to enable pointer events for chat windows while letting clicks pass through gaps */}
            {activeChats.map(userId => (
                <div key={userId} className="pointer-events-auto">
                    <ChatWindow userId={userId} />
                </div>
            ))}
        </div>
    )
}
