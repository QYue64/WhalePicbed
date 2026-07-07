const tokenVaultEncoder = new TextEncoder();
const tokenVaultDecoder = new TextDecoder();
const tokenCipherVersion = "v1";

export async function encryptUploadToken(secret: string, token: string): Promise<string> {
  const key = await uploadTokenCipherKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    tokenVaultEncoder.encode(token),
  );

  return `${tokenCipherVersion}.${base64UrlEncode(iv)}.${base64UrlEncode(new Uint8Array(encrypted))}`;
}

export async function decryptUploadToken(secret: string, ciphertext: string | undefined | null): Promise<string | null> {
  if (!ciphertext) return null;

  const [version, ivValue, encryptedValue] = ciphertext.split(".");
  if (version !== tokenCipherVersion || !ivValue || !encryptedValue) return null;

  try {
    const key = await uploadTokenCipherKey(secret);
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: base64UrlDecode(ivValue) },
      key,
      base64UrlDecode(encryptedValue),
    );
    return tokenVaultDecoder.decode(decrypted);
  } catch {
    return null;
  }
}

async function uploadTokenCipherKey(secret: string): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    tokenVaultEncoder.encode(`upload-token-vault:${secret}`),
  );
  return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlDecode(value: string): Uint8Array<ArrayBuffer> {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}
