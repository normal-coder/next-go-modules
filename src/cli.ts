#!/usr/bin/env node

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

const templates = {
  config: `import { GoModulesConfig } from 'next-go-modules'

export const goModulesConfig: GoModulesConfig = {
  modules: {
    // Add your Go modules here
    // Example:
    // 'my-tool': {
    //   name: 'my-tool',
    //   fullName: 'yourdomain.com/my-tool',
    //   repo: 'https://github.com/yourusername/my-tool',
    //   description: 'Your tool description',
    //   install: 'go get -u yourdomain.com/my-tool',
    //   version: 'v1.0.0',
    //   aliases: ['tool'],
    // },
  },
}
`,

  middleware: `import { createGoModulesMiddleware } from 'next-go-modules'
import { goModulesConfig } from './config/go-modules'

const goModulesMiddleware = createGoModulesMiddleware({
  config: goModulesConfig,
  debug: process.env.NODE_ENV === 'development',
})

export default function middleware(request: any) {
  return goModulesMiddleware(request)
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|sitemap.xml).*)',
  ],
}
`,

  middlewareIntegration: `// Integration example for existing middleware.ts
import { createGoModulesMiddleware, composeMiddleware } from 'next-go-modules'
import { goModulesConfig } from './config/go-modules'

// Your existing middleware
function yourExistingMiddleware(request: any) {
  // Your existing logic
}

// Go modules middleware
const goModulesMiddleware = createGoModulesMiddleware({
  config: goModulesConfig,
  debug: process.env.NODE_ENV === 'development',
})

// Compose middlewares
export default composeMiddleware(
  goModulesMiddleware,
  yourExistingMiddleware
)

// Or manually:
// export default function middleware(request: any) {
//   const goModulesResponse = goModulesMiddleware(request)
//   if (goModulesResponse) return goModulesResponse
//   return yourExistingMiddleware(request)
// }
`,

  appRoute: `import { createGoModulesApiRoute, createGoModulesHeadRoute } from 'next-go-modules'
import { goModulesConfig } from '../../../../../config/go-modules'

export const GET = createGoModulesApiRoute(goModulesConfig)
export const HEAD = createGoModulesHeadRoute(goModulesConfig)
`,

  pageRoute: `import { createGoModulesApiRoute } from 'next-go-modules'
import { goModulesConfig } from '../../../config/go-modules'

export default createGoModulesApiRoute(goModulesConfig)
`,
}

function createFile(path: string, content: string, force = false) {
  if (existsSync(path) && !force) {
    console.log(`⚠️  File already exists: ${path}`)
    return false
  }

  const dir = path.substring(0, path.lastIndexOf('/'))
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }

  writeFileSync(path, content)
  console.log(`✅ Created: ${path}`)
  return true
}

function init() {
  const cwd = process.cwd()
  const force = process.argv.includes('--force')

  console.log('🚀 Initializing next-go-modules...\n')

  // Create config
  createFile(join(cwd, 'config/go-modules.ts'), templates.config, force)

  // Check for existing middleware
  const middlewarePath = join(cwd, 'middleware.ts')
  if (existsSync(middlewarePath) && !force) {
    console.log('⚠️  Existing middleware.ts detected!')
    console.log('\nTo integrate with existing middleware, add this to your middleware.ts:')
    console.log(`\n${templates.middlewareIntegration}`)
    console.log('\nOr run with --force to overwrite existing middleware.ts')
  }
  else {
    createFile(middlewarePath, templates.middleware, force)
  }

  // Detect Next.js structure and create appropriate API route
  if (existsSync(join(cwd, 'app'))) {
    // App Router
    createFile(
      join(cwd, 'app/api/go-modules/[...module]/route.ts'),
      templates.appRoute,
      force,
    )
  }
  else if (existsSync(join(cwd, 'pages'))) {
    // Pages Router
    createFile(
      join(cwd, 'pages/api/go-modules/[...module].ts'),
      templates.pageRoute,
      force,
    )
  }
  else {
    console.log('⚠️  Could not detect Next.js structure. Please create API routes manually.')
  }

  console.log('\n🎉 Setup complete!')
  console.log('\nNext steps:')
  console.log('1. Edit config/go-modules.ts to add your Go modules')
  console.log('2. Start your Next.js development server')
  console.log('\nFor more information, visit: https://github.com/normal-coder/next-go-modules')
}

if (require.main === module) {
  init()
}

export { init }
