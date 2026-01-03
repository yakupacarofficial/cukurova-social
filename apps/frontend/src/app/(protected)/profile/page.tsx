'use client'

import { useState, useRef } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { api, apiWithFile } from '@/lib/api'
import type { User } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'

export default function ProfilePage() {
    const { user, session, setUser } = useAuthStore()
    const [isEditing, setIsEditing] = useState(false)
    const [name, setName] = useState(user?.name || '')
    const [department, setDepartment] = useState(user?.department || '')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleSave = async () => {
        if (!session) return
        setIsLoading(true)
        setError('')

        try {
            const updatedUser = await api<User>('/users/me', {
                method: 'PATCH',
                body: { name, department },
                token: session.accessToken,
            })
            setUser(updatedUser)
            setIsEditing(false)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Güncelleme başarısız')
        } finally {
            setIsLoading(false)
        }
    }

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !session) return

        if (file.size > 5 * 1024 * 1024) {
            setError('Dosya boyutu 5MB\'dan büyük olamaz.')
            return
        }

        if (!file.type.startsWith('image/')) {
            setError('Sadece resim dosyaları yüklenebilir.')
            return
        }

        setIsLoading(true)
        setError('')

        try {
            const formData = new FormData()
            formData.append('avatar', file)
            const updatedUser = await apiWithFile<User>('/users/me/avatar', formData, session.accessToken, 'PATCH')
            setUser(updatedUser)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Avatar güncellenemedi')
        } finally {
            setIsLoading(false)
        }
    }

    if (!user) return null

    return (
        <div className="container max-w-2xl py-6">
            <Card>
                <CardHeader>
                    <CardTitle>Profil</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Avatar */}
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Avatar
                                src={user.avatarUrl}
                                alt={user.name || user.email}
                                size="lg"
                            />
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleAvatarChange}
                                accept="image/*"
                                className="hidden"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isLoading}
                                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                            >
                                <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                        </div>
                        <div>
                            <h3 className="font-semibold">{user.name || 'Anonim'}</h3>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                            {error}
                        </div>
                    )}

                    {isEditing ? (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-medium">
                                    Ad Soyad
                                </label>
                                <Input
                                    id="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Adınızı girin"
                                />
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="department" className="text-sm font-medium">
                                    Bölüm
                                </label>
                                <Input
                                    id="department"
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    placeholder="Örn: Bilgisayar Mühendisliği"
                                />
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    onClick={handleSave}
                                    isLoading={isLoading}
                                >
                                    Kaydet
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setIsEditing(false)
                                        setName(user.name || '')
                                        setDepartment(user.department || '')
                                    }}
                                    disabled={isLoading}
                                >
                                    İptal
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Ad Soyad</p>
                                <p>{user.name || 'Belirtilmemiş'}</p>
                            </div>

                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Bölüm</p>
                                <p>{user.department || 'Belirtilmemiş'}</p>
                            </div>

                            <Button onClick={() => setIsEditing(true)}>
                                Profili Düzenle
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
