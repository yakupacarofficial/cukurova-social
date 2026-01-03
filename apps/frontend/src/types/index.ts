export interface User {
    id: string
    email: string
    name: string | null
    department: string | null
    avatarUrl: string | null
    emailVerified: boolean
    createdAt: string
}

export interface Post {
    id: string
    content: string
    imageUrl: string | null
    authorId: string
    createdAt: string
    updatedAt: string
    author: {
        id: string
        name: string | null
        avatarUrl: string | null
        department: string | null
    }
    likesCount: number
    commentsCount: number
    isLiked: boolean
}

export interface Comment {
    id: string
    content: string
    authorId: string
    postId: string
    createdAt: string
    author: {
        id: string
        name: string | null
        avatarUrl: string | null
    }
}

export interface Session {
    accessToken: string
    refreshToken: string
    expiresAt: number
}

export interface PaginatedResponse<T> {
    data: T[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}
