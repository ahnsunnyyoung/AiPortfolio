import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join, resolve } from "node:path";
import { after, test } from "node:test";
import { pathToFileURL } from "node:url";
import typescript from "typescript";

const root = resolve(import.meta.dirname, "..");
const outputRoot = join(root, "dist");
mkdirSync(outputRoot, { recursive: true });
const output = mkdtempSync(join(outputRoot, "vercel-esm-test-"));
after(() => rmSync(output, { recursive: true, force: true }));

for (const directory of ["api", "server", "shared"]) {
  const destination = join(output, directory);
  mkdirSync(destination);
  for (const file of readdirSync(join(root, directory)).filter((name) => name.endsWith(".ts"))) {
    const source = readFileSync(join(root, directory, file), "utf8");
    const result = typescript.transpileModule(source, {
      compilerOptions: { module: typescript.ModuleKind.ESNext, target: typescript.ScriptTarget.ES2022 },
    });
    writeFileSync(join(destination, file.replace(/\.ts$/, ".js")), result.outputText);
  }
}

test("compiled Vercel function resolves ESM imports and serves health", async () => {
  process.env.DATABASE_URL = "postgresql://test:test@localhost/test";
  const { default: handler } = await import(pathToFileURL(join(output, "api", "[...path].js")).href);
  const server = createServer(handler);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/health`);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, "ok");
  } finally {
    server.close();
  }
});
