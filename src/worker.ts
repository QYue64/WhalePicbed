import { renderVuePage } from "./vue-page";
import { decryptUploadToken, encryptUploadToken } from "./token-vault";

const MAX_UPLOAD_SIZE = 50 * 1024 * 1024;
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const IMAGE_PREFIX = "uploads";
const THUMBNAIL_PREFIX = "thumbnails";
const MAX_THUMBNAIL_SIZE = 512 * 1024;
const UPLOAD_TOKEN_PREFIX = "upload_token:";
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;
const DEFAULT_R2_FREE_STORAGE_BYTES = 10 * 1024 * 1024 * 1024;
const DEFAULT_OIDC_SCOPE = "openid profile email";
const DEFAULT_ADMIN_ROLE = "admin";
const OIDC_STATE_COOKIE = "picbed_oidc_state";
const SESSION_COOKIE = "picbed_session";
const OIDC_STATE_TTL_SECONDS = 10 * 60;

type ImageRecord = {
  id: string;
  object_key: string;
  file_name: string;
  mime_type: string;
  size: number;
  public_url: string;
  sha256: string;
  created_at: string;
  views: number;
  width: number | null;
  height: number | null;
};

type ApiImage = {
  id: string;
  key: string;
  fileName: string;
  mimeType: string;
  size: number;
  publicUrl: string;
  thumbnailUrl: string;
  sha256: string;
  createdAt: string;
  views: number;
  width: number | null;
  height: number | null;
};

type UploadTokenRecord = {
  id: string;
  name: string;
  tokenHash: string;
  tokenCiphertext?: string;
  createdAt: string;
  lastUsedAt: string | null;
  enabled: boolean;
};

type ApiUploadToken = {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
  enabled: boolean;
  canReveal: boolean;
};

type AuthUser = {
  sub: string;
  email: string;
  preferredUsername: string;
  name: string;
  picture: string;
  roles: string[];
};

type SessionPayload = {
  exp: number;
  user: AuthUser;
};

type OidcStatePayload = {
  exp: number;
  state: string;
  nonce: string;
  returnTo: string;
  codeVerifier: string;
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();
let imageSchemaReady = false;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    try {
      if (url.pathname === "/") {
        return htmlResponse(renderVuePage());
      }

      if ((url.pathname === "/logo.svg" || url.pathname === "/favicon.svg" || url.pathname === "/favicon.ico") && (request.method === "GET" || request.method === "HEAD")) {
        return svgResponse(request.method === "HEAD" ? "" : logoSvg());
      }

      if (url.pathname === "/auth/login" && request.method === "GET") {
        return startOidcLogin(request, env);
      }

      if (url.pathname === "/auth/callback" && request.method === "GET") {
        return handleOidcCallback(request, env);
      }

      if (url.pathname === "/auth/logout" && request.method === "GET") {
        return logout(request, env);
      }

      if ((url.pathname === "/api/me" || url.pathname === "/api/auth/status") && request.method === "GET") {
        const user = await getSessionUser(request, env);
        return jsonResponse({ authenticated: Boolean(user), user });
      }

      if (url.pathname === "/api/images" && request.method === "GET") {
        return listImages(request, env);
      }

      if (url.pathname === "/api/image-dimensions" && request.method === "GET") {
        return listImageDimensions(env);
      }

      if (url.pathname === "/api/stats" && request.method === "GET") {
        return getStats(env);
      }

      if (url.pathname === "/api/upload" && request.method === "POST") {
        return requireUploadAuth(request, env, (tokenId) => uploadImage(request, env, tokenId));
      }

      if (url.pathname.startsWith("/api/images/") && url.pathname.endsWith("/thumbnail") && request.method === "POST") {
        return createImageThumbnail(request, url, env);
      }

      if (url.pathname.startsWith("/api/images/") && url.pathname.endsWith("/dimensions") && request.method === "POST") {
        return updateImageDimensions(request, url, env);
      }

      if (url.pathname === "/api/tokens" && request.method === "GET") {
        return requireAuth(request, env, () => listUploadTokens(env));
      }

      if (url.pathname === "/api/tokens" && request.method === "POST") {
        return requireAuth(request, env, () => createUploadToken(request, env));
      }

      if (url.pathname.startsWith("/api/tokens/") && request.method === "GET") {
        return requireAuth(request, env, () => revealUploadToken(url, env));
      }

      if (url.pathname.startsWith("/api/tokens/") && request.method === "DELETE") {
        return requireAuth(request, env, () => deleteUploadToken(url, env));
      }

      if (url.pathname.startsWith("/api/images/") && request.method === "DELETE") {
        return requireAuth(request, env, () => deleteImage(url, env));
      }

      if (url.pathname.startsWith("/i/") && (request.method === "GET" || request.method === "HEAD")) {
        return serveImage(request, url, env);
      }

      return jsonResponse({ error: "Not found" }, 404);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return jsonResponse({ error: message }, 500);
    }
  },
};

async function startOidcLogin(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const config = oidcConfig(request, env);
  if (config instanceof Response) return config;
  if (url.origin !== config.appOrigin) {
    return redirectResponse(new URL(`/auth/login${url.search}`, config.appOrigin).toString());
  }
  const state = randomToken(24);
  const nonce = randomToken(24);
  const codeVerifier = randomToken(48);
  const codeChallenge = await pkceChallenge(codeVerifier);
  const returnTo = normalizeReturnTo(url.searchParams.get("return_to"));
  const redirectUri = oidcRedirectUri(request, env);
  const stateCookie = await signJson(env, {
    exp: nowSeconds() + OIDC_STATE_TTL_SECONDS,
    state,
    nonce,
    returnTo,
    codeVerifier,
  } satisfies OidcStatePayload);
  const authorizeUrl = new URL(`${config.issuer}/oauth/authorize`);
  authorizeUrl.searchParams.set("client_id", config.clientId);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", config.scope);
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("nonce", nonce);
  authorizeUrl.searchParams.set("code_challenge", codeChallenge);
  authorizeUrl.searchParams.set("code_challenge_method", "S256");

  return redirectResponse(authorizeUrl.toString(), {
    "Set-Cookie": cookieHeader(request, OIDC_STATE_COOKIE, stateCookie, OIDC_STATE_TTL_SECONDS, "/auth"),
  });
}

async function handleOidcCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const config = oidcConfig(request, env);
  if (config instanceof Response) return config;
  const code = url.searchParams.get("code") || "";
  const callbackState = url.searchParams.get("state") || "";
  const error = url.searchParams.get("error");
  if (error) {
    return htmlResponse("SSO 登录失败：" + escapeText(error), 400);
  }
  if (!code || !callbackState) {
    return htmlResponse("SSO 回调缺少 code 或 state", 400);
  }

  const stateCookie = getCookie(request, OIDC_STATE_COOKIE);
  const statePayload = stateCookie ? await verifySignedJson<OidcStatePayload>(env, stateCookie) : null;
  if (!statePayload || statePayload.exp < nowSeconds()) {
    return htmlResponse("SSO 登录状态已过期，请重新登录", 400);
  }
  if (!timingSafeStringEqual(callbackState, statePayload.state)) {
    return htmlResponse("SSO state 校验失败", 400);
  }

  const tokenResponse = await fetch(`${config.issuer}/oauth/token`, {
    method: "POST",
    headers: {
      "accept": "application/json",
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
      redirect_uri: oidcRedirectUri(request, env),
      code_verifier: statePayload.codeVerifier,
    }),
  });
  const tokenBody = await tokenResponse.json().catch(() => ({})) as Record<string, unknown>;
  const accessToken = typeof tokenBody.access_token === "string" ? tokenBody.access_token : "";
  if (!tokenResponse.ok || !accessToken) {
    return htmlResponse("SSO token 换取失败", 502);
  }

  const userInfoResponse = await fetch(`${config.issuer}/oauth/userinfo`, {
    headers: {
      "accept": "application/json",
      "authorization": `Bearer ${accessToken}`,
    },
  });
  const userInfo = await userInfoResponse.json().catch(() => ({})) as Record<string, unknown>;
  const user = oidcUserFromUserInfo(userInfo);
  if (!userInfoResponse.ok || !user) {
    return htmlResponse("SSO 用户信息读取失败", 502);
  }
  if (!hasAdminRole(user, env)) {
    return adminDeniedResponse(request);
  }

  const session = await signJson(env, {
    exp: nowSeconds() + SESSION_TTL_SECONDS,
    user,
  } satisfies SessionPayload);

  const headers = new Headers();
  headers.append("Set-Cookie", cookieHeader(request, SESSION_COOKIE, session, SESSION_TTL_SECONDS));
  headers.append("Set-Cookie", cookieHeader(request, OIDC_STATE_COOKIE, "", 0, "/auth"));
  return redirectResponse(statePayload.returnTo, headers);
}

async function logout(request: Request, env: Env): Promise<Response> {
  const headers = new Headers();
  headers.append("Set-Cookie", cookieHeader(request, SESSION_COOKIE, "", 0));
  headers.append("Set-Cookie", cookieHeader(request, OIDC_STATE_COOKIE, "", 0, "/auth"));
  const config = oidcConfig(request, env, false);
  if (config instanceof Response) return redirectResponse(`${appOrigin(request, env)}/`, headers);

  const logoutUrl = new URL(`${config.issuer}/oauth/logout`);
  logoutUrl.searchParams.set("client_id", config.clientId);
  logoutUrl.searchParams.set("post_logout_redirect_uri", `${config.appOrigin}/`);
  logoutUrl.searchParams.set("state", randomToken(16));
  return redirectResponse(logoutUrl.toString(), headers);
}

async function requireAuth(
  request: Request,
  env: Env,
  handler: () => Promise<Response>,
): Promise<Response> {
  if (!(await getSessionUser(request, env))) {
    return jsonResponse({ error: "请先登录" }, 401);
  }
  return handler();
}

async function requireUploadAuth(
  request: Request,
  env: Env,
  handler: (tokenId: string | null) => Promise<Response>,
): Promise<Response> {
  if (await getSessionUser(request, env)) {
    return handler(null);
  }

  const token = bearerToken(request);
  if (!token) {
    return jsonResponse({ error: "请先登录或提供上传令牌" }, 401);
  }

  const tokenRecord = await verifyUploadToken(env, token);
  if (!tokenRecord) {
    return jsonResponse({ error: "上传令牌无效" }, 401);
  }

  return handler(tokenRecord.id);
}

async function getSessionUser(request: Request, env: Env): Promise<AuthUser | null> {
  const sessionCookie = getCookie(request, SESSION_COOKIE);
  const session = sessionCookie ? await verifySignedJson<SessionPayload>(env, sessionCookie) : null;
  if (!session || session.exp < nowSeconds() || !session.user?.sub || !hasAdminRole(session.user, env)) return null;
  return session.user;
}

async function listUploadTokens(env: Env): Promise<Response> {
  const listed = await env.SESSIONS.list({ prefix: UPLOAD_TOKEN_PREFIX });
  const tokens = await Promise.all(
    listed.keys.map(async (key) => {
      const record = await env.SESSIONS.get<UploadTokenRecord>(key.name, "json");
      return record ? toApiUploadToken(record) : null;
    }),
  );

  return jsonResponse({
    tokens: tokens
      .filter((token): token is ApiUploadToken => token !== null)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
  });
}

async function createUploadToken(request: Request, env: Env): Promise<Response> {
  const body = await readJsonObject(request);
  const rawName = typeof body.name === "string" ? body.name.trim() : "";
  const name = rawName || "未命名应用";

  if (name.length > 40) {
    return jsonResponse({ error: "令牌名称不能超过 40 个字符" }, 400);
  }

  const id = crypto.randomUUID();
  const token = `npb_${base64UrlEncode(crypto.getRandomValues(new Uint8Array(32)))}`;
  const createdAt = new Date().toISOString();
  const record: UploadTokenRecord = {
    id,
    name,
    tokenHash: await hashUploadToken(env, token),
    tokenCiphertext: await encryptUploadToken(env.SESSION_SECRET, token),
    createdAt,
    lastUsedAt: null,
    enabled: true,
  };

  await env.SESSIONS.put(uploadTokenKey(id), JSON.stringify(record));
  return jsonResponse({ token, item: toApiUploadToken(record) }, 201);
}

async function revealUploadToken(url: URL, env: Env): Promise<Response> {
  const id = decodeURIComponent(url.pathname.replace("/api/tokens/", ""));
  if (!id) {
    return jsonResponse({ error: "令牌不存在" }, 404);
  }

  const record = await env.SESSIONS.get<UploadTokenRecord>(uploadTokenKey(id), "json");
  if (!record) {
    return jsonResponse({ error: "令牌不存在" }, 404);
  }

  const token = await decryptUploadToken(env.SESSION_SECRET, record.tokenCiphertext);
  if (!token) {
    return jsonResponse({ error: "这个令牌是旧版本生成的，不能再次查看，请重新生成" }, 409);
  }

  return jsonResponse({ token, item: toApiUploadToken(record) });
}

async function deleteUploadToken(url: URL, env: Env): Promise<Response> {
  const id = decodeURIComponent(url.pathname.replace("/api/tokens/", ""));
  if (!id) {
    return jsonResponse({ error: "令牌不存在" }, 404);
  }

  await env.SESSIONS.delete(uploadTokenKey(id));
  return jsonResponse({ ok: true });
}

async function verifyUploadToken(env: Env, token: string): Promise<UploadTokenRecord | null> {
  const tokenHash = await hashUploadToken(env, token);
  const listed = await env.SESSIONS.list({ prefix: UPLOAD_TOKEN_PREFIX });

  for (const key of listed.keys) {
    const record = await env.SESSIONS.get<UploadTokenRecord>(key.name, "json");
    if (!record || !record.enabled) continue;
    if (record.tokenHash === tokenHash) return record;
  }

  return null;
}

async function touchUploadToken(env: Env, tokenId: string): Promise<void> {
  const key = uploadTokenKey(tokenId);
  const record = await env.SESSIONS.get<UploadTokenRecord>(key, "json");
  if (!record) return;

  record.lastUsedAt = new Date().toISOString();
  await env.SESSIONS.put(key, JSON.stringify(record));
}

async function hashUploadToken(env: Env, token: string): Promise<string> {
  return sha256Hex(`upload:${token}:${env.SESSION_SECRET}`);
}

function uploadTokenKey(id: string): string {
  return `${UPLOAD_TOKEN_PREFIX}${id}`;
}

function toApiUploadToken(record: UploadTokenRecord): ApiUploadToken {
  return {
    id: record.id,
    name: record.name,
    createdAt: record.createdAt,
    lastUsedAt: record.lastUsedAt,
    enabled: record.enabled,
    canReveal: Boolean(record.tokenCiphertext),
  };
}

function bearerToken(request: Request): string | null {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

async function signJson(env: Env, payload: Record<string, unknown>): Promise<string> {
  const payloadValue = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const signature = await hmacSha256(env.SESSION_SECRET, payloadValue);
  return `${payloadValue}.${base64UrlEncode(signature)}`;
}

async function verifySignedJson<T>(env: Env, value: string): Promise<T | null> {
  const [payloadValue, signatureValue] = value.split(".");
  if (!payloadValue || !signatureValue) return null;

  const expectedSignature = await hmacSha256(env.SESSION_SECRET, payloadValue);
  const actualSignature = base64UrlDecode(signatureValue);
  if (!timingSafeEqual(expectedSignature, actualSignature)) return null;

  try {
    return JSON.parse(decoder.decode(base64UrlDecode(payloadValue))) as T;
  } catch {
    return null;
  }
}

async function hmacSha256(secret: string, value: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return new Uint8Array(signature);
}

async function pkceChallenge(codeVerifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(codeVerifier));
  return base64UrlEncode(new Uint8Array(digest));
}

function randomToken(byteLength: number): string {
  return base64UrlEncode(crypto.getRandomValues(new Uint8Array(byteLength)));
}

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

type OidcConfig = {
  appOrigin: string;
  issuer: string;
  clientId: string;
  clientSecret: string;
  scope: string;
};

function oidcRedirectUri(request: Request, env: Env): string {
  return `${appOrigin(request, env)}/auth/callback`;
}

function oidcConfig(request: Request, env: Env, requireSecret = true): OidcConfig | Response {
  const issuer = normalizeOrigin(env.OIDC_ISSUER || "");
  const clientId = (env.OIDC_CLIENT_ID || "").trim();
  const clientSecret = (env.OIDC_CLIENT_SECRET || "").trim();
  if (!issuer || !clientId || (requireSecret && !clientSecret)) {
    return htmlResponse(
      "OIDC 未配置：请设置 OIDC_ISSUER、OIDC_CLIENT_ID 和 OIDC_CLIENT_SECRET 后再登录。",
      500,
    );
  }

  return {
    appOrigin: appOrigin(request, env),
    issuer,
    clientId,
    clientSecret,
    scope: (env.OIDC_SCOPE || DEFAULT_OIDC_SCOPE).trim() || DEFAULT_OIDC_SCOPE,
  };
}

function appOrigin(request: Request, env: Env): string {
  return normalizeOrigin(env.APP_ORIGIN || "") || new URL(request.url).origin;
}

function normalizeOrigin(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    return url.origin;
  } catch {
    return "";
  }
}

function r2StorageBytes(env: Env): number {
  const configured = Number(env.R2_FREE_STORAGE_BYTES || "");
  return Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_R2_FREE_STORAGE_BYTES;
}

function normalizeReturnTo(value: string | null): string {
  if (!value || !value.startsWith("/")) return "/";
  if (value.startsWith("//")) return "/";
  return value;
}

function oidcUserFromUserInfo(userInfo: Record<string, unknown>): AuthUser | null {
  const sub = typeof userInfo.sub === "string" ? userInfo.sub : "";
  if (!sub) return null;
  const roles = Array.isArray(userInfo.roles)
    ? userInfo.roles.filter((role): role is string => typeof role === "string").map((role) => role.trim()).filter(Boolean)
    : [];

  return {
    sub,
    email: typeof userInfo.email === "string" ? userInfo.email : "",
    preferredUsername: typeof userInfo.preferred_username === "string" ? userInfo.preferred_username : "",
    name: typeof userInfo.name === "string" ? userInfo.name : "",
    picture: typeof userInfo.picture === "string" ? userInfo.picture : "",
    roles,
  };
}

function hasAdminRole(user: AuthUser, env: Env): boolean {
  const requiredRole = (env.OIDC_ADMIN_ROLE || DEFAULT_ADMIN_ROLE).trim().toLowerCase();
  return user.roles.some((role) => role.toLowerCase() === requiredRole);
}

function adminDeniedResponse(request: Request): Response {
  const headers = new Headers();
  headers.append("Set-Cookie", cookieHeader(request, SESSION_COOKIE, "", 0));
  headers.append("Set-Cookie", cookieHeader(request, OIDC_STATE_COOKIE, "", 0, "/auth"));
  return htmlResponse(
    `<!doctype html><meta charset="utf-8"><title>权限不足</title><body style="font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 40px; color: #172033;"><h1>权限不足</h1><p>当前账号没有脑鲸图床管理员权限，请使用包含 admin 角色的账号登录。</p><p><a href="/">返回首页</a></p></body>`,
    403,
    headers,
  );
}

function timingSafeStringEqual(left: string, right: string): boolean {
  return timingSafeEqual(encoder.encode(left), encoder.encode(right));
}

function escapeText(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char] || char));
}

function timingSafeEqual(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false;

  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlDecode(value: string): Uint8Array {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  const value = await request.json().catch(() => ({}));
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  return value as Record<string, unknown>;
}

async function ensureImageSchema(env: Env): Promise<void> {
  if (imageSchemaReady) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS images (
      id TEXT PRIMARY KEY,
      object_key TEXT NOT NULL UNIQUE,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size INTEGER NOT NULL,
      public_url TEXT NOT NULL,
      sha256 TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_accessed_at TEXT,
      views INTEGER NOT NULL DEFAULT 0,
      width INTEGER,
      height INTEGER
    )`,
  ).run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_images_created_at ON images(created_at DESC)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_images_object_key ON images(object_key)").run();

  const columns = await env.DB.prepare("PRAGMA table_info(images)").all<{ name: string }>();
  const columnNames = new Set((columns.results || []).map((column) => column.name));
  if (!columnNames.has("width")) {
    await env.DB.prepare("ALTER TABLE images ADD COLUMN width INTEGER").run();
  }
  if (!columnNames.has("height")) {
    await env.DB.prepare("ALTER TABLE images ADD COLUMN height INTEGER").run();
  }
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_images_dimensions ON images(width, height)").run();
  imageSchemaReady = true;
}

async function uploadImage(request: Request, env: Env, uploadTokenId: string | null): Promise<Response> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return jsonResponse({ error: "请使用 multipart/form-data 上传" }, 400);
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const thumbnail = formData.get("thumbnail");
  const width = positiveInteger(formData.get("width"), 0);
  const height = positiveInteger(formData.get("height"), 0);
  if (!(file instanceof File)) {
    return jsonResponse({ error: "没有找到图片文件" }, 400);
  }

  if (!file.type.startsWith("image/")) {
    return jsonResponse({ error: "只允许上传图片" }, 400);
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    return jsonResponse({ error: "图片不能超过 50MB" }, 413);
  }

  const arrayBuffer = await file.arrayBuffer();
  const hash = await sha256Hex(arrayBuffer);
  const imageDimensions = imageDimensionsFromBytes(arrayBuffer, file.type);
  const storedWidth = width || imageDimensions?.width || null;
  const storedHeight = height || imageDimensions?.height || null;
  const id = crypto.randomUUID();
  const extension = extensionFromFile(file);
  const objectKey = `${IMAGE_PREFIX}/${new Date().toISOString().slice(0, 10)}/${id}${extension}`;
  const thumbnailKey = thumbnailKeyFromObjectKey(objectKey);
  const publicUrl = `/i/${objectKey}`;
  const createdAt = new Date().toISOString();

  const writes: Promise<unknown>[] = [
    env.IMAGES.put(objectKey, arrayBuffer, {
      httpMetadata: {
        contentType: file.type,
        cacheControl: "public, max-age=31536000, immutable",
      },
      customMetadata: {
        fileName: file.name,
        sha256: hash,
      },
    }),
  ];

  if (thumbnail instanceof File && thumbnail.type === "image/webp" && thumbnail.size > 0) {
    writes.push(env.IMAGES.put(thumbnailKey, await thumbnail.arrayBuffer(), {
      httpMetadata: {
        contentType: "image/webp",
        cacheControl: "public, max-age=31536000, immutable",
      },
      customMetadata: {
        sourceKey: objectKey,
      },
    }));
  }

  await Promise.all(writes);
  await ensureImageSchema(env);

  await env.DB.prepare(
    `INSERT INTO images
      (id, object_key, file_name, mime_type, size, public_url, sha256, created_at, views, width, height)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
  )
    .bind(id, objectKey, file.name, file.type, file.size, publicUrl, hash, createdAt, storedWidth, storedHeight)
    .run();

  if (uploadTokenId) {
    await touchUploadToken(env, uploadTokenId);
  }

  return jsonResponse({ image: toApiImage({
    id,
    object_key: objectKey,
    file_name: file.name,
    mime_type: file.type,
    size: file.size,
    public_url: publicUrl,
    sha256: hash,
    created_at: createdAt,
    views: 0,
    width: storedWidth,
    height: storedHeight,
  }, new URL(request.url).origin) }, 201);
}

async function listImages(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const page = positiveInteger(url.searchParams.get("page"), 1);
  const pageSize = Math.min(positiveInteger(url.searchParams.get("pageSize"), DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE);
  const dimension = parseDimensionFilter(url.searchParams.get("dimension"));
  const offset = (page - 1) * pageSize;
  const whereClauses: string[] = [];
  const whereBindings: (number | string)[] = [];
  if (dimension) {
    whereClauses.push("width = ? AND height = ?");
    whereBindings.push(dimension.width, dimension.height);
  }
  const whereSql = whereClauses.length ? `WHERE ${whereClauses.join(" AND ")}` : "";

  await ensureImageSchema(env);
  const result = await env.DB.prepare(
    `SELECT id, object_key, file_name, mime_type, size, public_url, sha256, created_at, views, width, height
     FROM images
     ${whereSql}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
  ).bind(...whereBindings, pageSize, offset).all<ImageRecord>();
  const count = await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM images ${whereSql}`,
  ).bind(...whereBindings).first<{ total: number }>();
  const total = count?.total ?? 0;

  return jsonResponse({
    images: result.results.map((image) => toApiImage(image, url.origin)),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  });
}

async function listImageDimensions(env: Env): Promise<Response> {
  await ensureImageSchema(env);
  const result = await env.DB.prepare(
    `SELECT width, height, COUNT(*) AS count
     FROM images
     WHERE width IS NOT NULL AND height IS NOT NULL
     GROUP BY width, height
     ORDER BY (width * height) DESC, width DESC, height DESC`,
  ).all<{ width: number; height: number; count: number }>();

  return jsonResponse({
    dimensions: result.results.map((dimension) => ({
      width: dimension.width,
      height: dimension.height,
      count: dimension.count,
      value: `${dimension.width}x${dimension.height}`,
    })),
  });
}

async function getStats(env: Env): Promise<Response> {
  await ensureImageSchema(env);
  const stats = await env.DB.prepare(
    "SELECT COUNT(*) AS totalImages, COALESCE(SUM(size), 0) AS usedBytes, COALESCE(SUM(views), 0) AS requestCount FROM images",
  ).first<{ totalImages: number; usedBytes: number; requestCount: number }>();
  const usedBytes = stats?.usedBytes ?? 0;

  return jsonResponse({
    totalImages: stats?.totalImages ?? 0,
    usedBytes,
    totalBytes: r2StorageBytes(env),
    remainingBytes: Math.max(0, r2StorageBytes(env) - usedBytes),
    requestCount: stats?.requestCount ?? 0,
  });
}

async function updateImageDimensions(request: Request, url: URL, env: Env): Promise<Response> {
  const id = imageIdFromSuffixPath(url, "/dimensions");
  await ensureImageSchema(env);
  const image = await env.DB.prepare(
    "SELECT object_key, mime_type, width, height FROM images WHERE id = ?",
  ).bind(id).first<{ object_key: string; mime_type: string; width: number | null; height: number | null }>();
  if (!image) {
    return jsonResponse({ error: "图片不存在" }, 404);
  }
  if (image.width && image.height) {
    return jsonResponse({ ok: true, width: image.width, height: image.height, skipped: true });
  }

  const object = await env.IMAGES.get(image.object_key);
  if (!object) {
    return jsonResponse({ error: "原图不存在" }, 404);
  }
  const dimensions = imageDimensionsFromBytes(await object.arrayBuffer(), image.mime_type);
  if (!dimensions) {
    return jsonResponse({ error: "无法解析图片真实尺寸" }, 422);
  }

  const result = await env.DB.prepare(
    "UPDATE images SET width = ?, height = ? WHERE id = ? AND (width IS NULL OR height IS NULL)",
  ).bind(dimensions.width, dimensions.height, id).run();

  if (!result.meta.changes) {
    const currentImage = await env.DB.prepare(
      "SELECT width, height FROM images WHERE id = ?",
    ).bind(id).first<{ width: number | null; height: number | null }>();
    if (currentImage?.width && currentImage.height) {
      return jsonResponse({ ok: true, width: currentImage.width, height: currentImage.height, skipped: true });
    }
    return jsonResponse({ error: "图片不存在" }, 404);
  }

  return jsonResponse({ ok: true, width: dimensions.width, height: dimensions.height });
}

async function deleteImage(url: URL, env: Env): Promise<Response> {
  const id = decodeURIComponent(url.pathname.replace("/api/images/", ""));
  await ensureImageSchema(env);
  const image = await env.DB.prepare(
    "SELECT object_key FROM images WHERE id = ?",
  ).bind(id).first<{ object_key: string }>();

  if (!image) {
    return jsonResponse({ error: "图片不存在" }, 404);
  }

  await Promise.all([
    env.IMAGES.delete(image.object_key),
    env.IMAGES.delete(thumbnailKeyFromObjectKey(image.object_key)),
  ]);
  await env.DB.prepare("DELETE FROM images WHERE id = ?").bind(id).run();

  return jsonResponse({ ok: true });
}

async function createImageThumbnail(request: Request, url: URL, env: Env): Promise<Response> {
  const id = imageIdFromThumbnailPath(url);
  await ensureImageSchema(env);
  const image = await env.DB.prepare(
    "SELECT object_key FROM images WHERE id = ?",
  ).bind(id).first<{ object_key: string }>();

  if (!image) {
    return jsonResponse({ error: "图片不存在" }, 404);
  }

  const thumbnailKey = thumbnailKeyFromObjectKey(image.object_key);
  const existing = await env.IMAGES.head(thumbnailKey);
  if (existing) {
    return jsonResponse({ thumbnailUrl: new URL(`/i/${thumbnailKey}`, url.origin).toString(), created: false });
  }

  const formData = await request.formData();
  const thumbnail = formData.get("thumbnail");
  if (!(thumbnail instanceof File)) {
    return jsonResponse({ error: "没有找到缩略图文件" }, 400);
  }

  if (thumbnail.type !== "image/webp") {
    return jsonResponse({ error: "缩略图必须是 WebP 格式" }, 400);
  }

  if (thumbnail.size <= 0 || thumbnail.size > MAX_THUMBNAIL_SIZE) {
    return jsonResponse({ error: "缩略图不能超过 512KB" }, 413);
  }

  await env.IMAGES.put(thumbnailKey, await thumbnail.arrayBuffer(), {
    httpMetadata: {
      contentType: "image/webp",
      cacheControl: "public, max-age=31536000, immutable",
    },
    customMetadata: {
      sourceKey: image.object_key,
    },
  });

  return jsonResponse({ thumbnailUrl: new URL(`/i/${thumbnailKey}`, url.origin).toString(), created: true }, 201);
}

async function serveImage(request: Request, url: URL, env: Env): Promise<Response> {
  const objectKey = decodeURIComponent(url.pathname.replace("/i/", ""));
  const isOriginalImage = objectKey.startsWith(`${IMAGE_PREFIX}/`);
  const isThumbnail = objectKey.startsWith(`${THUMBNAIL_PREFIX}/`);
  if (!isOriginalImage && !isThumbnail) {
    return jsonResponse({ error: "图片不存在" }, 404);
  }

  const object = await env.IMAGES.get(objectKey);
  if (!object) {
    return jsonResponse({ error: "图片不存在" }, 404);
  }

  if (isOriginalImage) {
    const shouldTrackView = url.searchParams.get("thumbgen") !== "1";
    if (shouldTrackView) {
      await ensureImageSchema(env);
      await env.DB.prepare(
        "UPDATE images SET views = views + 1, last_accessed_at = ? WHERE object_key = ?",
      ).bind(new Date().toISOString(), objectKey).run();
    }
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");

  return new Response(request.method === "HEAD" ? null : object.body, { headers });
}

function toApiImage(image: ImageRecord, origin: string): ApiImage {
  return {
    id: image.id,
    key: image.object_key,
    fileName: image.file_name,
    mimeType: image.mime_type,
    size: image.size,
    publicUrl: new URL(image.public_url, origin).toString(),
    thumbnailUrl: new URL(`/i/${thumbnailKeyFromObjectKey(image.object_key)}`, origin).toString(),
    sha256: image.sha256,
    createdAt: image.created_at,
    views: image.views,
    width: image.width ?? null,
    height: image.height ?? null,
  };
}

function thumbnailKeyFromObjectKey(objectKey: string): string {
  const withoutPrefix = objectKey.replace(`${IMAGE_PREFIX}/`, "");
  const withoutExtension = withoutPrefix.replace(/\.[^.]+$/, "");
  return `${THUMBNAIL_PREFIX}/${withoutExtension}.webp`;
}

function imageIdFromThumbnailPath(url: URL): string {
  return imageIdFromSuffixPath(url, "/thumbnail");
}

function imageIdFromSuffixPath(url: URL, suffix: string): string {
  const prefix = "/api/images/";
  const encodedId = url.pathname.slice(prefix.length, -suffix.length);
  return decodeURIComponent(encodedId);
}

function parseDimensionFilter(value: string | null): { width: number; height: number } | null {
  if (!value || value === "all") return null;
  const match = value.match(/^(\d+)x(\d+)$/);
  if (!match) return null;
  const width = positiveInteger(match[1], 0);
  const height = positiveInteger(match[2], 0);
  if (!width || !height) return null;
  return { width, height };
}

function imageDimensionsFromBytes(arrayBuffer: ArrayBuffer, mimeType: string): { width: number; height: number } | null {
  const bytes = new Uint8Array(arrayBuffer);
  if (mimeType === "image/png") {
    return pngDimensions(bytes);
  }
  if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
    return jpegDimensions(bytes);
  }
  if (mimeType === "image/webp") {
    return webpDimensions(bytes);
  }
  if (mimeType === "image/gif") {
    return gifDimensions(bytes);
  }
  return null;
}

function pngDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 24 || bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4e || bytes[3] !== 0x47) return null;
  return {
    width: readUint32(bytes, 16),
    height: readUint32(bytes, 20),
  };
}

function gifDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 10 || bytes[0] !== 0x47 || bytes[1] !== 0x49 || bytes[2] !== 0x46) return null;
  return {
    width: readUint16Little(bytes, 6),
    height: readUint16Little(bytes, 8),
  };
}

function jpegDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    const length = readUint16(bytes, offset + 2);
    if (!length || offset + 2 + length > bytes.length) return null;
    const isStartOfFrame = (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc);
    if (isStartOfFrame) {
      return {
        height: readUint16(bytes, offset + 5),
        width: readUint16(bytes, offset + 7),
      };
    }
    offset += 2 + length;
  }
  return null;
}

function webpDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (
    bytes.length < 30 ||
    readAscii(bytes, 0, 4) !== "RIFF" ||
    readAscii(bytes, 8, 4) !== "WEBP"
  ) {
    return null;
  }

  const chunkType = readAscii(bytes, 12, 4);
  if (chunkType === "VP8 " && bytes.length >= 30) {
    return {
      width: readUint16Little(bytes, 26) & 0x3fff,
      height: readUint16Little(bytes, 28) & 0x3fff,
    };
  }
  if (chunkType === "VP8L" && bytes.length >= 25) {
    const bits = bytes[21] | (bytes[22] << 8) | (bytes[23] << 16) | (bytes[24] << 24);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }
  if (chunkType === "VP8X" && bytes.length >= 30) {
    return {
      width: readUint24Little(bytes, 24) + 1,
      height: readUint24Little(bytes, 27) + 1,
    };
  }
  return null;
}

function readUint16(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] << 8) | bytes[offset + 1];
}

function readUint16Little(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readUint24Little(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
}

function readUint32(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

function readAscii(bytes: Uint8Array, offset: number, length: number): string {
  return Array.from(bytes.slice(offset, offset + length), (byte) => String.fromCharCode(byte)).join("");
}

function positiveInteger(value: FormDataEntryValue | number | string | null | unknown, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) return fallback;
  return parsed;
}

function extensionFromFile(file: File): string {
  const fromName = file.name.match(/\.[a-zA-Z0-9]+$/)?.[0]?.toLowerCase();
  if (fromName && fromName.length <= 8) return fromName;

  const knownTypes: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "image/avif": ".avif",
    "image/svg+xml": ".svg",
  };
  return knownTypes[file.type] ?? ".img";
}

async function sha256Hex(input: string | ArrayBuffer): Promise<string> {
  const data = typeof input === "string" ? encoder.encode(input) : input;
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function getCookie(request: Request, name: string): string | null {
  const cookie = request.headers.get("cookie");
  if (!cookie) return null;

  const parts = cookie.split(";").map((part) => part.trim());
  for (const part of parts) {
    const [key, ...value] = part.split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return null;
}

function cookieHeader(request: Request, name: string, value: string, maxAge: number, path = "/"): string {
  const encoded = encodeURIComponent(value);
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${name}=${encoded}; HttpOnly${secure}; SameSite=Lax; Path=${path}; Max-Age=${maxAge}`;
}

function jsonResponse(
  data: unknown,
  status = 200,
  headers: HeadersInit = {},
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...corsHeaders(),
      ...headers,
    },
  });
}

function htmlResponse(html: string, status = 200, headers: HeadersInit = {}): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("content-type", "text/html; charset=utf-8");
  return new Response(html, {
    status,
    headers: responseHeaders,
  });
}

function svgResponse(svg: string): Response {
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
}

function logoSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="脑鲸图床">
  <defs>
    <linearGradient id="bg" x1="18" y1="14" x2="112" y2="116" gradientUnits="userSpaceOnUse">
      <stop stop-color="#101827"/>
      <stop offset=".5" stop-color="#1e40af"/>
      <stop offset="1" stop-color="#0f766e"/>
    </linearGradient>
    <linearGradient id="card" x1="30" y1="27" x2="101" y2="103" gradientUnits="userSpaceOnUse">
      <stop stop-color="#38bdf8"/>
      <stop offset=".55" stop-color="#22d3ee"/>
      <stop offset="1" stop-color="#34d399"/>
    </linearGradient>
    <linearGradient id="cut" x1="30" y1="54" x2="101" y2="91" gradientUnits="userSpaceOnUse">
      <stop stop-color="#f8fbff"/>
      <stop offset="1" stop-color="#ccfbf1"/>
    </linearGradient>
    <filter id="markShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="7" flood-color="#020617" flood-opacity=".28"/>
    </filter>
  </defs>
  <rect width="128" height="128" rx="28" fill="url(#bg)"/>
  <g filter="url(#markShadow)">
    <rect x="27" y="24" width="58" height="58" rx="16" fill="#ffffff" opacity=".14"/>
    <rect x="39" y="35" width="58" height="58" rx="16" fill="#ffffff" opacity=".18"/>
    <rect x="24" y="44" width="70" height="60" rx="18" fill="url(#card)"/>
    <path d="M34 57h48" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".3"/>
    <circle cx="77" cy="62" r="4" fill="#ecfeff" opacity=".82"/>
    <path d="M31 91l15-16 12 11 15-21 17 26" fill="none" stroke="#ecfeff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".72"/>
    <path d="M33 84l14-12 11 9 16-19" fill="none" stroke="#0f766e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".22"/>
    <rect x="75" y="47" width="35" height="25" rx="12" fill="#ecfeff" opacity=".88"/>
    <rect x="75" y="76" width="39" height="26" rx="13" fill="#ccfbf1" opacity=".9"/>
    <rect x="84" y="55" width="15" height="7" rx="3.5" fill="#1e40af" opacity=".24"/>
    <rect x="86" y="85" width="17" height="8" rx="4" fill="#0f766e" opacity=".24"/>
  </g>
  <path d="M25 107h70" fill="none" stroke="#34d399" stroke-width="3" stroke-linecap="round" opacity=".18"/>
</svg>`;
}

function redirectResponse(location: string, headers: HeadersInit = {}): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Location", location);
  return new Response(null, {
    status: 302,
    headers: responseHeaders,
  });
}

function corsHeaders(): HeadersInit {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
    "access-control-allow-headers": "authorization, content-type",
  };
}
