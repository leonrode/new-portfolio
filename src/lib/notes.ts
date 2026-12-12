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
    const { data, content } = parseFrontmatter(raw);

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
