'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

export function Header() {
    const router = useRouter()
    const { user, logout } = useAuthStore()

    const handleLogout = () => {
        logout()
        router.push('/login')
    }

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 items-center">
                <div className="mr-4 flex">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:shadow-green-500/20 transition-all">
                            <span className="text-lg font-bold text-white">Ç</span>
                        </div>
                        <span className="hidden font-bold sm:inline-block bg-gradient-to-r from-emerald-600 to-green-700 bg-clip-text text-transparent dark:from-emerald-400 dark:to-green-500">
                            Çukurova Social
                        </span>
                    </Link>
                </div>

                <div className="flex flex-1 items-center justify-end gap-4">
                    {user && (
                        <>
                            <Link
                                href="/profile"
                                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                            >
                                <Avatar
                                    src={user.avatarUrl}
                                    alt={user.name || user.email}
                                    size="sm"
                                />
                                <span className="hidden sm:inline text-sm font-medium">
                                    {user.name || 'Profil'}
                                </span>
                            </Link>

                            <Button variant="ghost" size="sm" onClick={handleLogout}>
                                <svg className="h-4 w-4 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                <span className="hidden sm:inline">Çıkış</span>
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </header>
    )
}
