import { setNotesSnapshot, useNotesStore } from "./notesStore";

export interface NoteMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  readingTime: string;
  draft?: boolean;
}

export interface Note extends NoteMeta {
  content: string;
  preamble: string;
}

interface ParsedFrontmatter {
  data: Record<string, string | string[] | boolean>;
  content: string;
}

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/**
 * Lightweight browser-safe YAML frontmatter parser so Vite does not need Node Buffer polyfills.
 */
function parseFrontmatter(raw: string): ParsedFrontmatter {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: normalized };
  }

  const [, yamlBlock, body] = match;
  const data: Record<string, string | string[] | boolean> = {};
  let activeArrayKey: string | null = null;

  for (const line of yamlBlock.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    if (trimmed.startsWith("- ") && activeArrayKey) {
      const existing = data[activeArrayKey];
      if (Array.isArray(existing)) {
        existing.push(stripQuotes(trimmed.slice(2)));
      }
      continue;
    }

    activeArrayKey = null;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rawValue = trimmed.slice(colonIdx + 1).trim();

    if (rawValue === "") {
      data[key] = [];
      activeArrayKey = key;
    } else if (rawValue.startsWith("[") && rawValue.endsWith("]")) {
      data[key] = rawValue
        .slice(1, -1)
        .split(",")
        .map((item) => stripQuotes(item))
        .filter(Boolean);
    } else if (rawValue === "true" || rawValue === "false") {
      data[key] = rawValue === "true";
    } else {
      data[key] = stripQuotes(rawValue);
    }
  }

  return { data, content: body.trim() };
}

function countDelimiterDelta(line: string): number {
  let delta = 0;
  let inString = false;
  let escaped = false;

  for (const ch of line) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "(" || ch === "{" || ch === "[") delta += 1;
    if (ch === ")" || ch === "}" || ch === "]") delta -= 1;
  }

  return delta;
}

/**
 * Extracts leading Typst `#let` / `#set` rules at the top of a note so they
 * are injected into Typlet's `preamble` instead of rendered as Markdown headings.
 */
function extractNotePreamble(body: string): { preamble: string; content: string } {
  const lines = body.split("\n");
  const preambleLines: string[] = [];
  let index = 0;
  let openDepth = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (openDepth > 0) {
      preambleLines.push(line);
      openDepth = Math.max(0, openDepth + countDelimiterDelta(line));
      index += 1;
      continue;
    }

    if (trimmed === "") {
      if (preambleLines.length > 0) {
        preambleLines.push(line);
      }
      index += 1;
      continue;
    }

    if (/^#(let|set)\b/.test(trimmed)) {
      preambleLines.push(line);
      openDepth = Math.max(0, openDepth + countDelimiterDelta(line));
      index += 1;
      continue;
    }

    if (trimmed.startsWith("//") && preambleLines.length > 0) {
      preambleLines.push(line);
      index += 1;
      continue;
    }

    break;
  }

  // If no `#let` / `#set` rules were found, return body untouched.
  if (!preambleLines.some((line) => /^#(let|set)\b/.test(line.trim()))) {
    return { preamble: "", content: body.trim() };
  }

  return {
    preamble: preambleLines.join("\n").trim(),
    content: lines.slice(index).join("\n").trim(),
  };
}

function estimateReadingTime(markdown: string): string {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

const rawNoteModules = import.meta.glob("../content/notes/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const parsedNotes: Note[] = Object.entries(rawNoteModules)
  .map(([filePath, raw]) => {
    const fileSlug = filePath.split("/").pop()?.replace(/\.md$/, "") ?? "note";
    const { data, content: rawBody } = parseFrontmatter(raw);
    const { preamble, content } = extractNotePreamble(rawBody);

    const slug = typeof data.slug === "string" && data.slug ? data.slug : fileSlug;
    const title = typeof data.title === "string" && data.title ? data.title : fileSlug;
    const date = typeof data.date === "string" ? data.date : "";
    const summary = typeof data.summary === "string" ? data.summary : "";
    const tags = Array.isArray(data.tags) ? data.tags : [];
    const draft = data.draft === true;

    return {
      slug,
      title,
      date,
      summary,
      tags,
      draft,
      readingTime: estimateReadingTime(content),
      preamble,
      content,
    };
  })
  .filter((note) => !note.draft)
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

setNotesSnapshot(parsedNotes);

if (import.meta.hot) {
  import.meta.hot.accept();
}

export function useNotes(): Note[] {
  return useNotesStore();
}

export function useNote(slug?: string): Note | undefined {
  const notes = useNotesStore();
  return slug ? notes.find((note) => note.slug === slug) : undefined;
}

export function getAllNotes(): Note[] {
  return parsedNotes;
}

export function getNoteBySlug(slug: string): Note | undefined {
  return parsedNotes.find((note) => note.slug === slug);
}

export function formatNoteDate(dateStr: string): string {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).toLowerCase();
}
