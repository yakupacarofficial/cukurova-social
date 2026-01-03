'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export default function RegisterPage() {
    const router = useRouter()
    const { register, isLoading } = useAuthStore()
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        // Validate email domain
        if (!email.endsWith('@ogr.cu.edu.tr')) {
            setError('Sadece @ogr.cu.edu.tr uzantılı e-postalar kabul edilmektedir.')
            return
        }

        // Validate password
        if (password.length < 8) {
            setError('Şifre en az 8 karakter olmalıdır.')
            return
        }

        if (password !== confirmPassword) {
            setError('Şifreler eşleşmiyor.')
            return
        }

        try {
            await register(email, password, name || undefined)
            setSuccess(true)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Kayıt başarısız')
        }
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4 py-12">
                <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                            <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <CardTitle className="text-2xl text-green-600">Kayıt Başarılı!</CardTitle>
                        <CardDescription className="mt-2">
                            E-posta adresinize bir doğrulama bağlantısı gönderildi.
                            Lütfen gelen kutunuzu kontrol edin ve bağlantıya tıklayarak hesabınızı doğrulayın.
                        </CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Link href="/login" className="w-full">
                            <Button variant="outline" className="w-full">
                                Giriş Sayfasına Dön
                            </Button>
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center shadow-lg shadow-green-500/25">
                        <span className="text-2xl font-bold text-white">Ç</span>
                    </div>
                    <CardTitle className="text-2xl">Kayıt Ol</CardTitle>
                    <CardDescription>
                        Çukurova Üniversitesi e-postanız ile kayıt olun
                    </CardDescription>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label htmlFor="name" className="text-sm font-medium">
                                Ad Soyad <span className="text-muted-foreground">(isteğe bağlı)</span>
                            </label>
                            <Input
                                id="name"
                                type="text"
                                placeholder="Ahmet Yılmaz"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="email" className="text-sm font-medium">
                                E-posta
                            </label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="ogrenci@ogr.cu.edu.tr"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                            <p className="text-xs text-muted-foreground">
                                Sadece @ogr.cu.edu.tr uzantılı e-postalar kabul edilmektedir.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="text-sm font-medium">
                                Şifre
                            </label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="En az 8 karakter"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={8}
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="confirmPassword" className="text-sm font-medium">
                                Şifre Tekrar
                            </label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>

                        {error && (
                            <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                                {error}
                            </div>
                        )}

                        <div className="rounded-md bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-800 dark:text-amber-200">
                            ⚠️ Bu platform Çukurova Üniversitesi ile resmi olarak bağlantılı değildir.
                        </div>
                    </CardContent>

                    <CardFooter className="flex flex-col gap-4">
                        <Button type="submit" className="w-full" isLoading={isLoading}>
                            Kayıt Ol
                        </Button>

                        <p className="text-sm text-muted-foreground text-center">
                            Zaten hesabınız var mı?{' '}
                            <Link href="/login" className="text-primary hover:underline font-medium">
                                Giriş Yap
                            </Link>
                        </p>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
