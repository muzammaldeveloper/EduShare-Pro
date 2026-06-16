import type {
  LoginResponse,
  Material,
  MaterialFilters,
} from "@/lib/types"

/**
 * Base URL for the EduShare Pro FastAPI backend.
 * Configure NEXT_PUBLIC_API_BASE_URL in your environment; falls back to
 * the local dev server documented in the API spec.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:8000"

const TOKEN_KEY = "edushare_access_token"

/* -------------------------------------------------------------------------- */
/* Token helpers                                                              */
/* -------------------------------------------------------------------------- */

export function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  if (typeof window === "undefined") return
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(TOKEN_KEY)
}

export function isAuthenticated(): boolean {
  return Boolean(getToken())
}

/* -------------------------------------------------------------------------- */
/* Error handling                                                             */
/* -------------------------------------------------------------------------- */

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

async function parseError(res: Response, fallback: string): Promise<never> {
  let message = fallback
  try {
    const data = await res.json()
    if (data?.detail) {
      message =
        typeof data.detail === "string"
          ? data.detail
          : JSON.stringify(data.detail)
    }
  } catch {
    /* response had no JSON body */
  }
  throw new ApiError(message, res.status)
}

function authHeaders(): HeadersInit {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/* -------------------------------------------------------------------------- */
/* Auth                                                                       */
/* -------------------------------------------------------------------------- */

export async function login(
  username: string,
  password: string,
): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) {
    if (res.status === 401) {
      throw new ApiError("Invalid credentials", 401)
    }
    return parseError(res, "Login failed")
  }
  return res.json()
}

/* -------------------------------------------------------------------------- */
/* Public routes                                                              */
/* -------------------------------------------------------------------------- */

export async function getMaterials(
  filters: MaterialFilters = {},
): Promise<Material[]> {
  const params = new URLSearchParams()
  if (filters.subject) params.set("subject", filters.subject)
  if (filters.category) params.set("category", filters.category)
  if (filters.search) params.set("search", filters.search)
  const query = params.toString()
  const res = await fetch(
    `${API_BASE_URL}/api/v1/materials${query ? `?${query}` : ""}`,
  )
  if (!res.ok) return parseError(res, "Failed to load materials")
  return res.json()
}

export async function incrementDownload(
  id: string,
): Promise<{ id: string; download_count: number }> {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/materials/${id}/download`,
    { method: "PATCH" },
  )
  if (!res.ok) return parseError(res, "Failed to register download")
  return res.json()
}

/* -------------------------------------------------------------------------- */
/* Admin routes (protected)                                                   */
/* -------------------------------------------------------------------------- */

export async function getAdminMaterials(): Promise<Material[]> {
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/materials`, {
    headers: { ...authHeaders() },
  })
  if (!res.ok) return parseError(res, "Failed to load materials")
  return res.json()
}

export async function uploadMaterial(data: {
  title: string
  subject: string
  category: string
  file: File
}): Promise<Material> {
  const formData = new FormData()
  formData.append("title", data.title)
  formData.append("subject", data.subject)
  formData.append("category", data.category)
  formData.append("file", data.file)

  // Note: do NOT set Content-Type — the browser sets the multipart boundary.
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/materials`, {
    method: "POST",
    headers: { ...authHeaders() },
    body: formData,
  })
  if (!res.ok) return parseError(res, "Upload failed")
  return res.json()
}

export async function updateMaterial(
  id: string,
  data: Partial<Pick<Material, "title" | "subject" | "category">>,
): Promise<Material> {
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/materials/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  })
  if (!res.ok) return parseError(res, "Update failed")
  return res.json()
}

export async function deleteMaterial(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/materials/${id}`, {
    method: "DELETE",
    headers: { ...authHeaders() },
  })
  if (!res.ok && res.status !== 204) {
    return parseError(res, "Delete failed")
  }
}
