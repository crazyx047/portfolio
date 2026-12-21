import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getPublicAssetPath(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/'
  const cleanRelative = relativePath.replace(/^\/+/, '')
  return `${base}${cleanRelative}`
}
