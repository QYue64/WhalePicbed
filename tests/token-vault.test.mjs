import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const outDir = "/tmp/whalepicbed-token-vault-test";
mkdirSync(outDir, { recursive: true });
execFileSync(
  "npx",
  [
    "tsc",
    "src/token-vault.ts",
    "--outDir",
    outDir,
    "--module",
    "NodeNext",
    "--moduleResolution",
    "NodeNext",
    "--target",
    "ES2022",
    "--skipLibCheck",
  ],
  { cwd: process.cwd(), stdio: "pipe" },
);

const vault = await import(join(outDir, "token-vault.js") + `?cache=${Date.now()}`);

test("upload token vault encrypts and decrypts a token with the same secret", async () => {
  const token = "npb_test_upload_token";
  const ciphertext = await vault.encryptUploadToken("session-secret", token);

  assert.match(ciphertext, /^v1\./);
  assert.notEqual(ciphertext, token);
  assert.equal(await vault.decryptUploadToken("session-secret", ciphertext), token);
});

test("upload token vault returns null for legacy records without ciphertext", async () => {
  assert.equal(await vault.decryptUploadToken("session-secret", ""), null);
  assert.equal(await vault.decryptUploadToken("session-secret", undefined), null);
});

test("upload token vault refuses ciphertext encrypted with another secret", async () => {
  const ciphertext = await vault.encryptUploadToken("session-secret", "npb_test_upload_token");

  assert.equal(await vault.decryptUploadToken("another-secret", ciphertext), null);
});
