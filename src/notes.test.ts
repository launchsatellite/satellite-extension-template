import { describe, expect, it } from "vitest";
import {
  addNote,
  maxNoteLength,
  maxNotes,
  parseNotes,
  removeNote,
  serializeNotes,
  toggleNote,
  type Note,
} from "./notes.ts";

const two: Note[] = [
  { id: "a", text: "Ship the docs", done: false },
  { id: "b", text: "Tag v0.1.0", done: true },
];

describe("parseNotes", () => {
  it("reads back what serializeNotes wrote", () => {
    expect(parseNotes(serializeNotes(two))).toEqual(two);
  });

  it("starts empty when the file is missing, broken or not a list", () => {
    expect(parseNotes(null)).toEqual([]);
    expect(parseNotes("{not json")).toEqual([]);
    expect(parseNotes('{"id":"a"}')).toEqual([]);
  });

  it("drops entries edited into the wrong shape instead of failing the whole list", () => {
    const text = JSON.stringify([two[0], { id: 1, text: "x", done: false }, "loose", null]);
    expect(parseNotes(text)).toEqual([two[0]]);
  });

  it("keeps at most maxNotes from a file that grew outside the view", () => {
    const many = Array.from({ length: maxNotes + 5 }, (_, i) => ({
      id: `${i}`,
      text: "x",
      done: false,
    }));
    expect(parseNotes(JSON.stringify(many))).toHaveLength(maxNotes);
  });
});

describe("addNote", () => {
  it("trims the text and ignores a blank one", () => {
    expect(addNote([], "  Ship it  ", "c")).toEqual([{ id: "c", text: "Ship it", done: false }]);
    expect(addNote(two, "   ", "c")).toBe(two);
  });

  it("caps the text length and the number of notes", () => {
    expect(addNote([], "x".repeat(maxNoteLength + 10), "c")[0]?.text).toHaveLength(maxNoteLength);
    const full = Array.from({ length: maxNotes }, (_, i) => ({
      id: `${i}`,
      text: "x",
      done: false,
    }));
    expect(addNote(full, "one more", "c")).toBe(full);
  });
});

describe("toggleNote and removeNote", () => {
  it("change only the note they name", () => {
    expect(toggleNote(two, "a").map((note) => note.done)).toEqual([true, true]);
    expect(removeNote(two, "b")).toEqual([two[0]]);
    expect(removeNote(two, "missing")).toEqual(two);
  });
});
