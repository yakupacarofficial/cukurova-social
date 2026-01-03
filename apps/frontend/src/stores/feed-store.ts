import { create } from 'zustand'
import type { Post, PaginatedResponse } from '@/types'
import { api, apiWithFile } from '@/lib/api'
import { useAuthStore } from './auth-store'

interface FeedState {
    posts: Post[]
    isLoading: boolean
    hasMore: boolean
    page: number

    // Actions
    fetchPosts: (refresh?: boolean) => Promise<void>
    createPost: (content: string, image?: File) => Promise<void>
    deletePost: (postId: string) => Promise<void>
    toggleLike: (postId: string) => Promise<void>
    addPost: (post: Post) => void
    updatePost: (postId: string, updates: Partial<Post>) => void
    incrementCommentCount: (postId: string) => void
    reset: () => void
}

export const useFeedStore = create<FeedState>()((set, get) => ({
    posts: [],
    isLoading: false,
    hasMore: true,
    page: 1,

    fetchPosts: async (refresh = false) => {
        const { isLoading, hasMore, page, posts } = get()
        const session = useAuthStore.getState().session

        if (isLoading || (!hasMore && !refresh)) return

        set({ isLoading: true })

        try {
            const currentPage = refresh ? 1 : page
            const response = await api<PaginatedResponse<Post>>(`/posts?page=${currentPage}&limit=20`, {
                token: session?.accessToken,
            })

            set({
                posts: refresh ? response.data : [...posts, ...response.data],
                page: currentPage + 1,
                hasMore: currentPage < response.meta.totalPages,
            })
        } catch (error) {
            console.error('Failed to fetch posts:', error)
        } finally {
            set({ isLoading: false })
        }
    },

    createPost: async (content, image) => {
        const session = useAuthStore.getState().session
        if (!session) return

        set({ isLoading: true })

        try {
            let newPost: Post

            if (image) {
                const formData = new FormData()
                formData.append('content', content)
                formData.append('image', image)
                newPost = await apiWithFile<Post>('/posts', formData, session.accessToken)
            } else {
                newPost = await api<Post>('/posts', {
                    method: 'POST',
                    body: { content },
                    token: session.accessToken,
                })
            }

            set((state) => ({
                posts: [newPost, ...state.posts],
            }))
        } finally {
            set({ isLoading: false })
        }
    },

    deletePost: async (postId) => {
        const session = useAuthStore.getState().session
        if (!session) return

        try {
            await api(`/posts/${postId}`, {
                method: 'DELETE',
                token: session.accessToken,
            })

            set((state) => ({
                posts: state.posts.filter((p) => p.id !== postId),
            }))
        } catch (error) {
            console.error('Failed to delete post:', error)
        }
    },

    toggleLike: async (postId) => {
        const session = useAuthStore.getState().session
        if (!session) return

        // Optimistic update
        set((state) => ({
            posts: state.posts.map((p) =>
                p.id === postId
                    ? {
                        ...p,
                        isLiked: !p.isLiked,
                        likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1,
                    }
                    : p
            ),
        }))

        try {
            await api(`/posts/${postId}/likes/toggle`, {
                method: 'POST',
                token: session.accessToken,
            })
        } catch (error) {
            // Revert on error
            set((state) => ({
                posts: state.posts.map((p) =>
                    p.id === postId
                        ? {
                            ...p,
                            isLiked: !p.isLiked,
                            likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1,
                        }
                        : p
                ),
            }))
            console.error('Failed to toggle like:', error)
        }
    },

    addPost: (post) => {
        set((state) => ({
            posts: [post, ...state.posts],
        }))
    },

    updatePost: (postId, updates) => {
        set((state) => ({
            posts: state.posts.map((p) => (p.id === postId ? { ...p, ...updates } : p)),
        }))
    },

    incrementCommentCount: (postId: string) => {
        set((state) => ({
            posts: state.posts.map((p) =>
                p.id === postId
                    ? { ...p, commentsCount: p.commentsCount + 1 }
                    : p
            ),
        }))
    },

    reset: () => {
        set({ posts: [], page: 1, hasMore: true })
    },
}))
