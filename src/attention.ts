// In-process "the agent is waiting on the human" announcements.
//
// Every Pi extension runs in this same Node process, so a plain process event is
// the one dependency-free way to let something else (a notifier, a status line,
// a Herdr pane) react to a question being asked — without this package knowing
// anything about what listens. Listeners use `process.on("pi:attention", …)`.

export const ATTENTION_EVENT = "pi:attention" as const;

export interface QuestionSummary {
  header: string;
  question: string;
  options: string[];
  multiSelect: boolean;
}

export type AttentionPayload =
  | {
      source: "askUserQuestion";
      kind: "question";
      cwd: string;
      questions: QuestionSummary[];
      timeoutMs: number;
    }
  | {
      source: "askUserQuestion";
      kind: "question-timeout";
      cwd: string;
      questions: QuestionSummary[];
    };

export function emitAttention(payload: AttentionPayload): void {
  try {
    // Node types process.emit as signals-only; as an EventEmitter it takes any event name.
    (process as unknown as NodeJS.EventEmitter).emit(ATTENTION_EVENT, payload);
  } catch {
    // a listener that throws must never break the question itself
  }
}

export function formatTimeout(timeoutMs: number): string {
  if (timeoutMs <= 0) return "waits for an answer";
  const total = Math.round(timeoutMs / 1000);
  return `no answer in ${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
