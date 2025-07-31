// Menu category constants and types
export const MENU_CATEGORIES = {
  APPETIZER: "Appetizer",
  MAIN_COURSE: "Main Course", 
  DESSERT: "Dessert",
  BEVERAGE: "Beverage",
  SNACK: "Snack"
} as const

export type MenuCategory = typeof MENU_CATEGORIES[keyof typeof MENU_CATEGORIES]

// Category mapping for different formats
export const CATEGORY_MAPPINGS: Record<string, MenuCategory> = {
  // Lowercase with underscores (dashboard filters)
  "appetizer": MENU_CATEGORIES.APPETIZER,
  "main_course": MENU_CATEGORIES.MAIN_COURSE,
  "dessert": MENU_CATEGORIES.DESSERT,
  "beverage": MENU_CATEGORIES.BEVERAGE,
  "snack": MENU_CATEGORIES.SNACK,
  
  // Proper case (database values)
  "Appetizer": MENU_CATEGORIES.APPETIZER,
  "Main Course": MENU_CATEGORIES.MAIN_COURSE,
  "Dessert": MENU_CATEGORIES.DESSERT,
  "Beverage": MENU_CATEGORIES.BEVERAGE,
  "Snack": MENU_CATEGORIES.SNACK,
  
  // Lowercase (alternative)
  "main course": MENU_CATEGORIES.MAIN_COURSE,
}

// Get all categories as array for dropdowns
export const getCategoriesArray = (): MenuCategory[] => {
  return Object.values(MENU_CATEGORIES)
}

// Normalize category value to standard format
export const normalizeCategory = (category: string): MenuCategory | null => {
  if (!category) return null
  
  // Try direct mapping first
  const mapped = CATEGORY_MAPPINGS[category]
  if (mapped) return mapped
  
  // Try case-insensitive matching
  const lowerCategory = category.toLowerCase()
  for (const [key, value] of Object.entries(CATEGORY_MAPPINGS)) {
    if (key.toLowerCase() === lowerCategory) {
      return value
    }
  }
  
  return null
}

// Menu item interface
export interface MenuItem {
  id: number
  name: string
  description?: string
  price: number
  category: MenuCategory
  stock: number
  is_available: boolean
  ingredients?: string
  photo_url?: string
  created_at: string
  updated_at: string
}

// Search and filter parameters
export interface MenuSearchParams {
  search?: string
  category?: string
  available_only?: boolean
  limit?: number
  offset?: number
}

// API response types
export interface MenuApiResponse {
  menu: MenuItem[]
  total?: number
  message?: string
}

export interface ApiError {
  error: string
  details?: string
}