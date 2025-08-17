import type { NextRequest, NextResponse } from 'next/server'

type MiddlewareFunction = (request: NextRequest) => NextResponse | Promise<NextResponse> | void | Promise<void>

/**
 * Compose multiple middleware functions
 * @param middlewares Array of middleware functions
 * @returns Combined middleware function
 */
export function composeMiddleware(...middlewares: MiddlewareFunction[]): MiddlewareFunction {
  return async (request: NextRequest) => {
    for (const middleware of middlewares) {
      const response = await middleware(request)
      if (response) {
        return response
      }
    }
  }
}
