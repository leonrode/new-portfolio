import { useSyncExternalStore } from "react";
import type { Note } from "./notes";

type Listener = () => void;

let snapshot: Note[] = [];
const listeners = new Set<Listener>();

export function setNotesSnapshot(nextNotes: Note[]): void {
  snapshot = nextNotes;
  for (const listener of listeners) {
    listener();
  }
}

export function getNotesSnapshot(): Note[] {
  return snapshot;
}

export function subscribeNotes(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useNotesStore(): Note[] {
  return useSyncExternalStore(subscribeNotes, getNotesSnapshot, getNotesSnapshot);
}
