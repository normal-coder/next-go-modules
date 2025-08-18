import type { MiddlewareOptions } from './types'
import { NextResponse } from 'next/server'
import { DEFAULT_CONFIG, getGoModule } from './core'

export function createGoModulesMiddleware(options: MiddlewareOptions) {
  const config = { ...DEFAULT_CONFIG, ...options.config }

  return function middleware(request: any): any {
    const { pathname } = request.nextUrl

    if (options.debug) {
      console.log(`[Go Modules Middleware] Processing: ${pathname}`)
    }

    // Check if it is a Go module path
    // Matching format: `/module-name` or `/module-name/subpath`
    const goModuleMatch = pathname.match(/^\/([^/]+)(?:\/(.*))?$/)

    if (goModuleMatch) {
      const moduleName = goModuleMatch[1]
      const subPath = goModuleMatch[2]

      // Check if it is a known Go module.
      const moduleData = getGoModule(moduleName, config.modules)

      if (moduleData) {
        if (options.debug) {
          console.log(`[Go Modules Middleware] Found module: ${moduleName}`)
        }

        // Construct a new URL pointing to the API route.
        const newUrl = new URL(request.url)
        newUrl.pathname = `${config.apiRoute}/${moduleName}`
        if (subPath) {
          newUrl.pathname += `/${subPath}`
        }

        return NextResponse.rewrite(newUrl)
      }
    }

    return NextResponse.next()
  }
}

// Export Middleware Configuration
export function getGoModulesMiddlewareConfig(options: MiddlewareOptions) {
  const config = { ...DEFAULT_CONFIG, ...options.config }

  return {
    matcher: config.matcher,
  }
}

// Direct middleware function for easier integration
export function goModulesMiddleware(request: any, options: MiddlewareOptions): any {
  const config = { ...DEFAULT_CONFIG, ...options.config }
  const { pathname } = request.nextUrl

  if (options.debug) {
    console.log(`[Go Modules Middleware] Processing: ${pathname}`)
  }

  // Check if it is a Go module path
  const goModuleMatch = pathname.match(/^\/([^/]+)(?:\/(.*))?$/)

  if (goModuleMatch) {
    const moduleName = goModuleMatch[1]
    const subPath = goModuleMatch[2]

    // Check if it is a known Go module
    const moduleData = getGoModule(moduleName, config.modules)

    if (moduleData) {
      if (options.debug) {
        console.log(`[Go Modules Middleware] Found module: ${moduleName}`)
      }

      // Construct a new URL pointing to the API route
      const newUrl = new URL(request.url)
      newUrl.pathname = `${config.apiRoute}/${moduleName}`
      if (subPath) {
        newUrl.pathname += `/${subPath}`
      }

      return NextResponse.rewrite(newUrl)
    }
  }

  return NextResponse.next()
}
