/**
 * How long one question may wait, as configured under settings `askUserQuestion`.
 * `timeoutMs` is the default for a call that names none; `maxTimeoutMs` bounds every wait.
 */
export interface TimeoutSettings {
  timeoutMs?: unknown;
  maxTimeoutMs?: unknown;
}

function nonNegative(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}

/**
 * Per-call `timeoutMs` wins; a configured `maxTimeoutMs` bounds it (and bounds "forever"
 * too); then settings `timeoutMs`; then env `ASK_USER_QUESTION_TIMEOUT_MS`. 0 or absent
 * waits forever. A `maxTimeoutMs` of 0 is no cap, as 0 is "forever" and not a duration.
 */
export function resolveTimeoutMs(
  settings: TimeoutSettings | undefined,
  requested: number | undefined,
  env: NodeJS.ProcessEnv = process.env,
): number {
  const cap = nonNegative(settings?.maxTimeoutMs);
  const resolved =
    requested !== undefined
      ? requested
      : (nonNegative(settings?.timeoutMs) ??
        nonNegative(Number(env.ASK_USER_QUESTION_TIMEOUT_MS)) ??
        0);
  return cap !== undefined && cap > 0 && (resolved <= 0 || resolved > cap)
    ? cap
    : resolved;
}
