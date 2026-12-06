export type Note = {
  id: string;
  text: string;
  done: boolean;
};

export const notesFile = "notes.json";
export const maxNotes = 200;
export const maxNoteLength = 500;

function isNote(value: unknown): value is Note {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "text" in value &&
    typeof value.text === "string" &&
    "done" in value &&
    typeof value.done === "boolean"
  );
}

export function parseNotes(text: string | null): Note[] {
  if (text === null) return [];
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];
  return value.filter(isNote).slice(0, maxNotes);
}

export function serializeNotes(notes: Note[]): string {
  return `${JSON.stringify(notes, null, 2)}\n`;
}

export function addNote(notes: Note[], text: string, id: string): Note[] {
  const trimmed = text.trim().slice(0, maxNoteLength);
  if (trimmed === "" || notes.length >= maxNotes) return notes;
  return [...notes, { id, text: trimmed, done: false }];
}

export function toggleNote(notes: Note[], id: string): Note[] {
  return notes.map((note) => (note.id === id ? { ...note, done: !note.done } : note));
}

export function removeNote(notes: Note[], id: string): Note[] {
  return notes.filter((note) => note.id !== id);
}
