/**
 * Format number to Indonesian Rupiah (IDR) currency
 * @param amount - The amount to format
 * @returns Formatted currency string
 */
export function formatIDR(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount
  
  if (isNaN(numAmount)) {
    return 'Rp 0'
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numAmount)
}

/**
 * Format number to Indonesian number format without currency symbol
 * @param amount - The amount to format
 * @returns Formatted number string
 */
export function formatNumber(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount
  
  if (isNaN(numAmount)) {
    return '0'
  }

  return new Intl.NumberFormat('id-ID').format(numAmount)
}

/**
 * Parse IDR string back to number
 * @param idrString - The IDR formatted string
 * @returns Number value
 */
export function parseIDR(idrString: string): number {
  // Remove currency symbols, dots (thousands separators), and spaces
  const cleanString = idrString.replace(/[Rp\s\.]/g, '').replace(',', '.')
  return parseFloat(cleanString) || 0
}
