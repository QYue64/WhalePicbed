interface Env {
  IMAGES: R2Bucket;
  DB: D1Database;
  SESSIONS: KVNamespace;
  SESSION_SECRET: string;
  OIDC_CLIENT_SECRET: string;
  APP_ORIGIN?: string;
  OIDC_CLIENT_ID?: string;
  OIDC_ISSUER?: string;
  OIDC_SCOPE?: string;
  OIDC_ADMIN_ROLE?: string;
  R2_FREE_STORAGE_BYTES?: string;
}
