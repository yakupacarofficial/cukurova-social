'use client'

import { useEffect } from 'react'
import { useFeedStore } from '@/stores/feed-store'
import { PostCard } from './post-card'

export function PostFeed() {
    const { posts, isLoading, hasMore, fetchPosts } = useFeedStore()

    useEffect(() => {
        fetchPosts(true)
    }, [])

    const handleLoadMore = () => {
        if (!isLoading && hasMore) {
            fetchPosts()
        }
    }

    if (posts.length === 0 && !isLoading) {
        return (
            <div className="text-center py-12">
                <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <svg className="h-8 w-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">Henüz gönderi yok</h3>
                <p className="text-muted-foreground">İlk gönderiyi sen paylaş!</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {posts.map((post) => (
                <PostCard key={post.id} post={post} />
            ))}

            {isLoading && (
                <div className="flex justify-center py-8">
                    <svg className="animate-spin h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                </div>
            )}

            {hasMore && !isLoading && (
                <div className="flex justify-center py-4">
                    <button
                        onClick={handleLoadMore}
                        className="px-6 py-2 rounded-lg bg-muted hover:bg-muted/80 font-medium transition-colors"
                    >
                        Daha fazla göster
                    </button>
                </div>
            )}
        </div>
    )
}
