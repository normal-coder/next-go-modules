export interface GoModule {
  name: string;
  fullName: string;
  repo: string;
  description: string;
  install: string;
  tags?: string[];
  version?: string;
  aliases?: string[];
}

export interface GoModulesConfig {
  modules: Record<string, GoModule>;
  apiRoute?: string;
  matcher?: string[];
  cacheControl?: string;
}

export interface MiddlewareOptions {
  config: GoModulesConfig;
  debug?: boolean;
}
