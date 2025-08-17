import type { NextRequest } from 'next/server'
import type { GoModulesConfig } from './types'
import { NextResponse } from 'next/server'
import { DEFAULT_CONFIG, generateGoModuleHTML, getGoModule } from './core'

export function createGoModulesApiRoute(config: GoModulesConfig) {
  const finalConfig = { ...DEFAULT_CONFIG, ...config }

  return async function handler(
    request: NextRequest,
    { params }: { params: Promise<{ module: string[] }> },
  ) {
    const { module } = await params
    const modulePath = module.join('/')

    // Try to get module configuration
    const moduleData = getGoModule(modulePath, finalConfig.modules)

    // If the module is not found, return 404.
    if (!moduleData) {
      return new NextResponse('Module not found', { status: 404 })
    }

    // Check if it is a `go get` request.
    // const url = new URL(request.url);
    // const goGet = url.searchParams.get('go-get'); // 暂时未使用

    // Set response headers
    const headers = new Headers({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': finalConfig.cacheControl || 'public, max-age=3600',
    })

    // Return HTML response to Go module
    const html = generateGoModuleHTML(moduleData)

    return new NextResponse(html, {
      status: 200,
      headers,
    })
  }
}

// API route that supports HEAD requests
export function createGoModulesHeadRoute(config: GoModulesConfig) {
  const finalConfig = { ...DEFAULT_CONFIG, ...config }

  return async function handler(
    request: NextRequest,
    { params }: { params: Promise<{ module: string[] }> },
  ) {
    const { module } = await params
    const modulePath = module.join('/')
    const moduleData = getGoModule(modulePath, finalConfig.modules)

    if (!moduleData) {
      return new NextResponse('Module not found', { status: 404 })
    }

    const headers = new Headers({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': finalConfig.cacheControl || 'public, max-age=3600',
    })

    return new NextResponse(null, {
      status: 200,
      headers,
    })
  }
}
