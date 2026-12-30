// The former file name (dist/home-connect-card.js) only loads the card: a resource that still points to it keeps working.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const dist = new URL("../dist/", import.meta.url);

test("home-connect-card.js loads smart-appliance-card.js of the same version", { skip: !existsSync(new URL("home-connect-card.js", dist)) && "dist not built" }, () => {
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const code = readFileSync(new URL("home-connect-card.js", dist), "utf8");
  assert.ok(code.length < 500, `${code.length} characters`);
  assert.equal(code.match(/import\(["'`]([^"'`]+)["'`]\)/)?.[1], `./smart-appliance-card.js?v=${version}`);
});
