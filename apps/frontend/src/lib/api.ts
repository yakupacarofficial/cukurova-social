const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

interface ApiOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    body?: unknown
    token?: string
}

class ApiError extends Error {
    constructor(
        public status: number,
        message: string
    ) {
        super(message)
        this.name = 'ApiError'
    }
}

export async function api<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = 'GET', body, token } = options

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    })

    const data = await response.json()

    if (!response.ok) {
        throw new ApiError(response.status, data.message || 'Bir hata oluştu')
    }

    return data as T
}

export async function apiWithFile<T>(
    endpoint: string,
    formData: FormData,
    token: string,
    method: 'POST' | 'PATCH' = 'POST'
): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    })

    const data = await response.json()

    if (!response.ok) {
        throw new ApiError(response.status, data.message || 'Bir hata oluştu')
    }

    return data as T
}
