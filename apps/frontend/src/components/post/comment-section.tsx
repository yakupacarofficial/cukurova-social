'use client'

import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'
import { useFeedStore } from '@/stores/feed-store'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { formatDate } from '@/lib/utils'
import type { Comment, PaginatedResponse } from '@/types'

interface CommentSectionProps {
    postId: string
}

export function CommentSection({ postId }: CommentSectionProps) {
    const { user, session } = useAuthStore()
    const [comments, setComments] = useState<Comment[]>([])
    const [newComment, setNewComment] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        loadComments()
    }, [postId])

    const loadComments = async () => {
        if (!session) return
        try {
            setIsLoading(true)
            const response = await api<PaginatedResponse<Comment>>(`/posts/${postId}/comments`, {
                token: session.accessToken,
            })
            setComments(response.data)
        } catch (error) {
            console.error('Failed to load comments:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newComment.trim() || !session || !user) return

        const tempId = Math.random().toString()
        const commentContent = newComment
        const optimisticComment: Comment = {
            id: tempId,
            content: commentContent,
            postId,
            authorId: user.id,
            createdAt: new Date().toISOString(),
            author: {
                id: user.id,
                name: user.name,
                avatarUrl: user.avatarUrl
            }
        }

        // Optimistic UI updates
        setComments(prev => [optimisticComment, ...prev])
        setNewComment('')
        // Update feed comment count instant
        useFeedStore.getState().incrementCommentCount(postId)

        try {
            setIsSubmitting(true)
            const realComment = await api<Comment>(`/posts/${postId}/comments`, {
                method: 'POST',
                body: { content: commentContent },
                token: session.accessToken,
            })

            // Replace optimistic comment with real one
            setComments(prev => prev.map(c => c.id === tempId ? realComment : c))
        } catch (error) {
            console.error('Failed to submit comment:', error)
            // Rollback on error
            setComments(prev => prev.filter(c => c.id !== tempId))
            setNewComment(commentContent) // Restore text
            // TODO: Decrement comment count if needed (requires adding decrement action)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="border-t bg-muted/30 p-4 space-y-4">
            {/* Comment Form */}
            <form onSubmit={handleSubmit} className="flex gap-3">
                <Avatar
                    src={user?.avatarUrl}
                    alt={user?.name || 'User'}
                    size="sm"
                />
                <div className="flex-1 flex gap-2">
                    <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Yorum yap..."
                        className="flex-1 bg-background rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <Button
                        type="submit"
                        size="sm"
                        disabled={!newComment.trim() || isSubmitting}
                        isLoading={isSubmitting}
                        className="rounded-full"
                    >
                        Gönder
                    </Button>
                </div>
            </form>

            {/* Comments List */}
            {isLoading ? (
                <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                </div>
            ) : (
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {comments.map((comment) => (
                        <div key={comment.id} className="flex gap-3 text-sm">
                            <Avatar
                                src={comment.author.avatarUrl}
                                alt={comment.author.name || 'User'}
                                size="sm"
                            />
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-foreground/90">
                                        {comment.author.name || 'Anonim'}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {formatDate(comment.createdAt)}
                                    </span>
                                </div>
                                <p className="text-foreground/80 break-words">{comment.content}</p>
                            </div>
                        </div>
                    ))}
                    {comments.length === 0 && (
                        <p className="text-center text-sm text-muted-foreground py-2">
                            Henüz yorum yapılmamış. İlk yorumu sen yap!
                        </p>
                    )}
                </div>
            )}
        </div>
    )
}
