import { describe, expect, it } from "vitest";

import { resolveTimeoutMs } from "../src/timeout";

const env = {} as NodeJS.ProcessEnv;

describe("resolveTimeoutMs", () => {
  it("lets a call's own timeoutMs win over every default", () => {
    expect(
      resolveTimeoutMs(
        { timeoutMs: 300_000, maxTimeoutMs: undefined },
        3_600_000,
        env,
      ),
    ).toBe(3_600_000);
    expect(resolveTimeoutMs(undefined, 0, env)).toBe(0);
  });

  it("falls from settings timeoutMs to the env variable to forever", () => {
    expect(resolveTimeoutMs({ timeoutMs: 300_000 }, undefined, env)).toBe(
      300_000,
    );
    expect(
      resolveTimeoutMs(undefined, undefined, {
        ASK_USER_QUESTION_TIMEOUT_MS: "60000",
      }),
    ).toBe(60_000);
    expect(resolveTimeoutMs(undefined, undefined, env)).toBe(0);
    expect(resolveTimeoutMs({ timeoutMs: "soon" }, undefined, env)).toBe(0);
  });

  it("caps a longer wait, and a request to wait forever, at maxTimeoutMs", () => {
    expect(
      resolveTimeoutMs(
        { timeoutMs: 300_000, maxTimeoutMs: 300_000 },
        3_600_000,
        env,
      ),
    ).toBe(300_000);
    expect(resolveTimeoutMs({ maxTimeoutMs: 300_000 }, 0, env)).toBe(300_000);
    expect(
      resolveTimeoutMs({ timeoutMs: 0, maxTimeoutMs: 300_000 }, undefined, env),
    ).toBe(300_000);
    expect(
      resolveTimeoutMs({ maxTimeoutMs: 300_000 }, undefined, {
        ASK_USER_QUESTION_TIMEOUT_MS: "0",
      }),
    ).toBe(300_000);
  });

  it("leaves a shorter wait alone", () => {
    expect(resolveTimeoutMs({ maxTimeoutMs: 300_000 }, 60_000, env)).toBe(
      60_000,
    );
    expect(
      resolveTimeoutMs(
        { timeoutMs: 60_000, maxTimeoutMs: 300_000 },
        undefined,
        env,
      ),
    ).toBe(60_000);
  });

  it("treats an absent, zero, or malformed cap as no cap", () => {
    expect(resolveTimeoutMs(undefined, 3_600_000, env)).toBe(3_600_000);
    expect(resolveTimeoutMs({ maxTimeoutMs: 0 }, 3_600_000, env)).toBe(
      3_600_000,
    );
    expect(resolveTimeoutMs({ maxTimeoutMs: "5 min" }, 0, env)).toBe(0);
    expect(resolveTimeoutMs({ maxTimeoutMs: -1 }, 3_600_000, env)).toBe(
      3_600_000,
    );
  });
});
