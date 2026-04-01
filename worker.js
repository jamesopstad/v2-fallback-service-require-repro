/**
 * Worker that uses require() to load a module, triggering the fallback service.
 *
 * This demonstrates the bug where V2 fallback requests report "import" as the
 * type even when the module was loaded via require().
 */

import { createRequire } from "node:module";

// Create a require function for use in ES modules
const require = createRequire(import.meta.url);

// Use require() to load the missing module - this should report type: "require"
// in the fallback request, but due to a bug it reports type: "import"
const missingModule = require("./missing-module.js");

export default {
  async fetch() {
    return new Response(
      `Module resolved: ${missingModule.default ?? missingModule}\n`,
    );
  },
};
