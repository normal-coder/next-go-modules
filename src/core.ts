import { GoModule, GoModulesConfig } from './types';

// Create alias mapping
function createAliasMap(modules: Record<string, GoModule>): Map<string, string> {
  const aliasMap = new Map<string, string>();

  Object.entries(modules).forEach(([key, module]) => {
    if (module.aliases) {
      module.aliases.forEach(alias => {
        aliasMap.set(alias, key);
      });
    }
    // Module name itself is also a valid path
    aliasMap.set(module.name, key);
  });

  return aliasMap;
}

// Obtain module configuration
export function getGoModule(
  modulePath: string, 
  modules: Record<string, GoModule>
): GoModule | null {
  const aliasMap = createAliasMap(modules);
  
  // Firstly, check if it is an alias.
  const actualKey = aliasMap.get(modulePath);
  if (actualKey) {
    return modules[actualKey];
  }
  
  // If not an alias, search directly
  return modules[modulePath] || null;
}

//  Obtain all modules
export function getAllGoModules(modules: Record<string, GoModule>): GoModule[] {
  return Object.values(modules);
}

// Get all module paths
export function getAllModulePaths(modules: Record<string, GoModule>): string[] {
  const paths: string[] = [];
  const aliasMap = createAliasMap(modules);
  
  aliasMap.forEach((_, path) => {
    paths.push(path);
  });
  
  return paths;
}

// Generate HTML for Go Modules
export function generateGoModuleHTML(module: GoModule): string {
  return `<!DOCTYPE html>
<html>
    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="go-import" content="${module.fullName} git ${module.repo}"/>
        <meta http-equiv="refresh" content="0; url=${module.repo}"/>
        <title>${module.name}</title>
    </head>
    <body>
        <h1>${module.name}</h1>
        <p>${module.description}</p>
        <p>Read the <a href="${module.repo}">documentation</a>.</p>
        <p>Install with: <code>${module.install}</code></p>
    </body>
</html>`;
}

// Default Configuration
export const DEFAULT_CONFIG: Partial<GoModulesConfig> = {
  apiRoute: '/api/go-modules',
  cacheControl: 'public, max-age=3600',
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|sitemap.xml).*)',
  ],
};
