'use client'

import { useEffect } from 'react'
import { initializeApplication } from '@/lib/startup'

/**
 * System initialization component
 * This runs on the client side to initialize the intelligent system
 */
export function SystemInitializer() {
  useEffect(() => {
    initializeApplication().catch(error => {
      console.error('System initialization failed:', error)
    })
  }, [])

  return null // This component doesn't render anything
}
