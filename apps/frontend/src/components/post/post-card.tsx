'use client'

import type { Post } from '@/types'
import { useFeedStore } from '@/stores/feed-store'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'
import { useState } from 'react'
import { CommentSection } from './comment-section'

interface PostCardProps {
    post: Post
}

export function PostCard({ post }: PostCardProps) {
    const { user } = useAuthStore()
    const { toggleLike, deletePost } = useFeedStore()
    const [showComments, setShowComments] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const handleLike = () => {
        toggleLike(post.id)
    }

    const handleDelete = async () => {
        if (!confirm('Bu gönderiyi silmek istediğinize emin misiniz?')) return

        setIsDeleting(true)
        try {
            await deletePost(post.id)
        } finally {
            setIsDeleting(false)
        }
    }

    const isAuthor = user?.id === post.authorId

    return (
        <Card className="overflow-hidden">
            <div className="p-4">
                {/* Author info */}
                <div className="flex items-start gap-3 mb-3">
                    <Avatar
                        src={post.author.avatarUrl}
                        alt={post.author.name || 'Anonim'}
                        size="md"
                    />
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold truncate">
                                {post.author.name || 'Anonim'}
                            </span>
                            {post.author.department && (
                                <span className="text-sm text-muted-foreground truncate">
                                    • {post.author.department}
                                </span>
                            )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                            {formatDate(post.createdAt)}
                        </span>
                    </div>

                    {isAuthor && (
                        <button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                        >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* Post content */}
                <p className="whitespace-pre-wrap break-words mb-3">{post.content}</p>

                {/* Post image */}
                {post.imageUrl && (
                    <div className="relative -mx-4 mb-3">
                        <img
                            src={post.imageUrl}
                            alt="Post image"
                            className="w-full object-cover max-h-[500px]"
                        />
                    </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-4 pt-3 border-t">
                    <button
                        onClick={handleLike}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${post.isLiked
                            ? 'text-red-500 bg-red-50 dark:bg-red-900/20'
                            : 'text-muted-foreground hover:bg-muted'
                            }`}
                    >
                        <svg
                            className="h-5 w-5"
                            fill={post.isLiked ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                            />
                        </svg>
                        <span className="text-sm font-medium">{post.likesCount}</span>
                    </button>

                    <button
                        onClick={() => setShowComments(!showComments)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${showComments
                            ? 'text-primary bg-primary/10'
                            : 'text-muted-foreground hover:bg-muted'
                            }`}
                    >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <span className="text-sm font-medium">{post.commentsCount}</span>
                    </button>
                </div>
            </div>

            {showComments && <CommentSection postId={post.id} />}
        </Card>
    )
}
