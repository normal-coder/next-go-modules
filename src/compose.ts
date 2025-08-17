import type { NextRequest, NextResponse } from 'next/server'

type MiddlewareFunction = (request: NextRequest) => NextResponse | void | Promise<NextResponse | void>

/**
 * Compose multiple middleware functions
 * @param middlewares Array of middleware functions
 * @returns Combined middleware function
 */
export function composeMiddleware(...middlewares: MiddlewareFunction[]): MiddlewareFunction {
  return async (request: NextRequest): Promise<NextResponse | void> => {
    for (const middleware of middlewares) {
      const response = await middleware(request)
      if (response) {
        return response
      }
    }
  }
}
