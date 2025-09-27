/**
 * Application startup and initialization utilities
 */

import { initializeSystem } from './api-service'

let isInitialized = false

/**
 * Initialize the application and all necessary systems
 */
export async function initializeApplication(): Promise<void> {
  if (isInitialized) {
    return
  }

  try {
    console.log('🚀 Initializing KALE Shield application...')
    
    // Initialize the intelligent insurance system
    await initializeSystem()
    
    isInitialized = true
    console.log('✅ KALE Shield application initialized successfully')
    
  } catch (error) {
    console.error('❌ Failed to initialize application:', error)
    // Don't throw - allow app to continue with reduced functionality
  }
}

/**
 * Check if the application is initialized
 */
export function isApplicationInitialized(): boolean {
  return isInitialized
}

/**
 * Reset initialization state (for testing)
 */
export function resetInitialization(): void {
  isInitialized = false
}
