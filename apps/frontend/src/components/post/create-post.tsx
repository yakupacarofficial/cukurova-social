'use client'

import { useState, useRef } from 'react'
import { useFeedStore } from '@/stores/feed-store'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'

export function CreatePost() {
    const { user } = useAuthStore()
    const { createPost, isLoading } = useFeedStore()
    const [content, setContent] = useState('')
    const [image, setImage] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            // Validate file size (5MB max)
            if (file.size > 5 * 1024 * 1024) {
                alert('Dosya boyutu 5MB\'dan büyük olamaz.')
                return
            }

            // Validate file type
            if (!file.type.startsWith('image/')) {
                alert('Sadece resim dosyaları yüklenebilir.')
                return
            }

            setImage(file)
            setImagePreview(URL.createObjectURL(file))
        }
    }

    const removeImage = () => {
        setImage(null)
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview)
            setImagePreview(null)
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!content.trim()) return

        try {
            await createPost(content, image || undefined)
            setContent('')
            removeImage()
        } catch (error) {
            console.error('Failed to create post:', error)
        }
    }

    return (
        <Card className="p-4">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-3">
                    <Avatar
                        src={user?.avatarUrl}
                        alt={user?.name || user?.email}
                        size="md"
                    />
                    <div className="flex-1">
                        <Textarea
                            placeholder="Ne düşünüyorsun?"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            maxLength={500}
                            className="min-h-[100px] resize-none"
                        />
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-muted-foreground">
                                {content.length}/500
                            </span>
                        </div>
                    </div>
                </div>

                {imagePreview && (
                    <div className="relative inline-block">
                        <img
                            src={imagePreview}
                            alt="Preview"
                            className="max-h-64 rounded-lg object-cover"
                        />
                        <button
                            type="button"
                            onClick={removeImage}
                            className="absolute top-2 right-2 p-1 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                        >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageSelect}
                        accept="image/*"
                        className="hidden"
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isLoading}
                    >
                        <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Fotoğraf
                    </Button>

                    <Button
                        type="submit"
                        disabled={!content.trim() || isLoading}
                        isLoading={isLoading}
                    >
                        Paylaş
                    </Button>
                </div>
            </form>
        </Card>
    )
}
