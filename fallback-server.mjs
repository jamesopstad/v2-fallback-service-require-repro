#!/usr/bin/env node
/**
 * Fallback service that logs V2 protocol requests to demonstrate the import type bug.
 *
 * Expected: When a module is loaded via require(), the `type` field should be "require".
 * Actual: The `type` field is always "import", even for require() calls.
 */

import { createServer } from "http";

const PORT = 8888;

const server = createServer(async (req, res) => {
  if (req.method !== "POST") {
    res.writeHead(405);
    res.end("Method not allowed - V2 uses POST");
    return;
  }

  const body = await readBody(req);
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    console.error("Failed to parse JSON:", body);
    res.writeHead(400);
    res.end("Invalid JSON");
    return;
  }

  const timestamp = new Date().toISOString();
  console.log(`\n[${timestamp}] V2 Request:`);
  console.log("  Raw JSON:", body);
  console.log("  Parsed fields:");
  console.log("    type:", data.type);
  console.log("    specifier:", data.specifier);
  console.log("    referrer:", data.referrer);

  // Check for the import type bug
  if (data.type === "import") {
    console.log('  BUG DETECTED: type is "import" but should be "require"');
  }

  // Return a CommonJS module (since it was require()'d)
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      commonJsModule: `module.exports = { default: "resolved via V2: ${data.specifier}" };`,
    }),
  );
});

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => resolve(data));
  });
}

server.listen(PORT, () => {
  console.log(`Fallback service listening on http://localhost:${PORT}`);
  console.log("Waiting for V2 module resolution requests...\n");
  console.log("This repro demonstrates the import type bug:");
  console.log("  - Worker uses require() to load a module");
  console.log('  - V2 fallback should report type: "require"');
  console.log('  - But it incorrectly reports type: "import"\n');
});
