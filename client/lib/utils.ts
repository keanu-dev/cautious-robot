import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a date string or Date object into a human-readable format
 * @param date Date string or Date object
 * @param options Optional Intl.DateTimeFormatOptions
 * @returns Formatted date string
 */
export function formatDate(
  date: string | Date | undefined,
  options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }
): string {
  if (!date) return 'No date provided';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  // Check if date is valid
  if (isNaN(d.getTime())) {
    return 'Invalid date';
  }
  
  return d.toLocaleDateString('en-US', options);
}

/**
 * Detect if the current context is a mobile iframe
 * This helps identify problematic authentication scenarios
 */
export function detectMobileIframe(): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    // Check if we're in an iframe
    const isInIframe = window !== window.top && window.top !== null;
    
    // Check if we're on mobile
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    // Check if we're in a cross-origin iframe
    const isCrossOrigin = isInIframe && window.top !== null && window.location.origin !== window.top.location.origin;
    
    return isInIframe && (isMobile || isCrossOrigin);
  } catch (error) {
    // If we can't access window.top due to cross-origin restrictions,
    // assume we're in a problematic iframe context
    return true;
  }
}

/**
 * Log authentication state for debugging mobile iframe issues
 */
export function logAuthState(context: string): void {
  if (typeof window === 'undefined') return;
  
  const isMobileIframe = detectMobileIframe();
  const hasLocalStorageToken = !!localStorage.getItem('token');
  const hasSessionStorageToken = !!sessionStorage.getItem('token');
  const hasCookieToken = typeof document !== 'undefined' && document.cookie.includes('token=');
  
  console.log(`🔐 Auth State [${context}]:`, {
    isMobileIframe,
    hasLocalStorageToken,
    hasSessionStorageToken,
    hasCookieToken,
    userAgent: navigator.userAgent.substring(0, 50),
    url: window.location.href,
    referrer: document.referrer || 'none'
  });
}

/**
 * Get the best available token for the current context
 * Prioritizes localStorage, then sessionStorage, then cookies
 */
export function getBestAvailableToken(): string | null {
  if (typeof window === 'undefined') return null;
  
  // Try localStorage first
  const localToken = localStorage.getItem('token');
  if (localToken) return localToken;
  
  // Try sessionStorage (especially for mobile iframes)
  const sessionToken = sessionStorage.getItem('token');
  if (sessionToken) {
    // Sync to localStorage for consistency
    localStorage.setItem('token', sessionToken);
    return sessionToken;
  }
  
  // Try to extract from cookies
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'token' && value) {
      localStorage.setItem('token', value);
      return value;
    }
  }
  
  return null;
}
