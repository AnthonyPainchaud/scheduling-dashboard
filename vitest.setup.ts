import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Explicit cleanup between tests: RTL's automatic afterEach-based cleanup only
// self-registers when it detects Vitest's `globals: true` mode, which this
// project doesn't use (tests import describe/it/expect explicitly instead).
afterEach(() => {
  cleanup();
});
