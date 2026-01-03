import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { SocketProvider } from '@/providers/socket-provider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Çukurova Social',
    description: 'Çukurova Üniversitesi öğrencileri için sosyal platform',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="tr" className="dark">
            <body className={`${inter.className} bg-black`}>
                <SocketProvider>
                    <main className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-black">
                        <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-900/20 via-transparent to-transparent pointer-events-none" />
                        <div className="relative">
                            {children}
                        </div>
                    </main>
                </SocketProvider>
            </body>
        </html>
    )
}
