import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const outDir = "/tmp/whalepicbed-gallery-reload-test";
mkdirSync(outDir, { recursive: true });
execFileSync(
  "npx",
  [
    "tsc",
    "src/gallery-reload.ts",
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

const reload = await import(join(outDir, "gallery-reload.js") + `?cache=${Date.now()}`);

test("fills infinite masonry back to the previous displayed amount after deletion", () => {
  assert.equal(reload.targetPageAfterDelete({
    displayedBeforeDelete: 40,
    deletedCount: 10,
    pageSize: 10,
    totalAfterDelete: 90,
  }), 4);
});

test("does not request beyond the new last page after deletion", () => {
  assert.equal(reload.targetPageAfterDelete({
    displayedBeforeDelete: 40,
    deletedCount: 5,
    pageSize: 10,
    totalAfterDelete: 12,
  }), 2);
});

test("keeps the first page when deletion happens before more pages were loaded", () => {
  assert.equal(reload.targetPageAfterDelete({
    displayedBeforeDelete: 8,
    deletedCount: 8,
    pageSize: 10,
    totalAfterDelete: 50,
  }), 1);
});
