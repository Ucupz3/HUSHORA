export type ApiErrorBody = { code?: string; message?: string }

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message)
    this.name = 'ApiError'
  }
}

type ApiOptions = Omit<RequestInit, 'body'> & { body?: unknown }

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase()
  const headers = new Headers(options.headers)
  let body: BodyInit | undefined

  if (options.body !== undefined) {
    if (options.body instanceof FormData) {
      body = options.body
    } else {
      headers.set('Content-Type', 'application/json')
      body = JSON.stringify(options.body)
    }
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfToken = sessionStorage.getItem('unsaid:csrf-token')
    if (csrfToken) headers.set('x-csrf-token', csrfToken)
  }

  const response = await fetch(`/api/v1${path}`, {
    ...options,
    method,
    headers,
    body,
    credentials: 'include',
  })

  if (response.status === 204) return undefined as T
  const result = await response.json().catch(() => null) as ApiErrorBody | T | null

  if (!response.ok) {
    const error = result as ApiErrorBody | null
    throw new ApiError(error?.message || 'Permintaan gagal. Coba lagi.', response.status, error?.code)
  }
  return result as T
}

export function notifyAuthChanged() {
  window.dispatchEvent(new Event('unsaid:auth-changed'))
}
