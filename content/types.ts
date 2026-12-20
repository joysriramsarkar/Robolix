export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: { title: string; text: string }[] }
  | { type: "callout"; tone: "tip" | "warn" | "key"; title: string; text: string }
  | { type: "code"; code: string; label?: string }
  | { type: "formula"; label: string; expr: string; note?: string }
  | { type: "table"; head: string[]; rows: string[][] };

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface LessonLab {
  starter: string;
  solution: string;
  goal: string;
  hints: string[];
}

export interface Lesson {
  slug: string;
  level: number;
  order: number;
  title: string;
  summary: string;
  minutes: number;
  kind: "theory" | "lab";
  blocks: Block[];
  quiz?: QuizQuestion[];
  lab?: LessonLab;
}
