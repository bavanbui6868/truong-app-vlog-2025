import { prisma } from '../db'

/**
 * Base service class that provides common database operations
 * All services should extend this class to maintain consistency
 */
export abstract class BaseService {
  protected prisma = prisma

  /**
   * Generic method to handle database errors
   */ 
  protected handleError(error: unknown, operation: string): never {
    console.error(`Database error in ${operation}:`, error)
    
    // Preserve original error message if available
    const errorMessage = error instanceof Error 
      ? error.message 
      : String(error)
    
    const enhancedError = new Error(`Failed to ${operation}: ${errorMessage}`)
    
    // Preserve stack trace if available
    if (error instanceof Error && error.stack) {
      enhancedError.stack = error.stack
    }
    
    throw enhancedError
  }

  /**
   * Generic method to safely execute database operations
   */
  protected async safeExecute<T>(
    operation: () => Promise<T>,
    operationName: string
  ): Promise<T> {
    try {
      return await operation()
    } catch (error) {
      this.handleError(error, operationName)
    }
  }
}
