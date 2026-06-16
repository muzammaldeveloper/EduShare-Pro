export const CATEGORIES = [
  "Past Paper",
  "E-Book",
  "Notes",
  "Assignment",
  "Slides",
  "Other",
] as const

export type Category = (typeof CATEGORIES)[number]

export interface Material {
  id: string
  title: string
  subject: string
  category: Category
  file_url: string
  cloudinary_public_id: string
  download_count: number
  created_at: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
}

export interface MaterialFilters {
  subject?: string
  category?: string
  search?: string
}
