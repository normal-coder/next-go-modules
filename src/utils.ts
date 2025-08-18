import type { NextRequest } from 'next/server'
import type { GoModulesConfig } from './types'
import { NextResponse } from 'next/server'
import { getGoModule } from './core'

/**
 * Simple middleware helper for direct use in middleware.ts
 * @param request NextRequest object
 * @param config Go modules configuration
 * @param debug Enable debug logging
 * @returns NextResponse or null if not a Go module request
 */
export function handleGoModulesRequest(
  request: NextRequest,
  config: GoModulesConfig,
  debug = false,
): NextResponse | null {
  const { pathname } = request.nextUrl

  if (debug) {
    console.log(`[Go Modules] Processing: ${pathname}`)
  }

  // Check if it is a Go module path
  const goModuleMatch = pathname.match(/^\/([^/]+)(?:\/(.*))?$/)

  if (goModuleMatch) {
    const moduleName = goModuleMatch[1]
    const subPath = goModuleMatch[2]

    // Check if it is a known Go module
    const moduleData = getGoModule(moduleName, config.modules)

    if (moduleData) {
      if (debug) {
        console.log(`[Go Modules] Found module: ${moduleName}`)
      }

      // Construct a new URL pointing to the API route
      const newUrl = new URL(request.url)
      newUrl.pathname = `${config.apiRoute || '/api/go-modules'}/${moduleName}`
      if (subPath) {
        newUrl.pathname += `/${subPath}`
      }

      return NextResponse.rewrite(newUrl)
    }
  }

  return null
}
