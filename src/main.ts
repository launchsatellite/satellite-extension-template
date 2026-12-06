import "./style.css";
import type { SatelliteContext } from "../types/satellite.d.ts";
import {
  addNote,
  notesFile,
  parseNotes,
  removeNote,
  serializeNotes,
  toggleNote,
  type Note,
} from "./notes.ts";

const { satellite } = window;

function element<T extends HTMLElement>(id: string, kind: new () => T): T {
  const found = document.getElementById(id);
  if (!(found instanceof kind)) throw new Error(`index.html is missing #${id}`);
  return found;
}

const projectName = element("project", HTMLHeadingElement);
const count = element("count", HTMLParagraphElement);
const form = element("add", HTMLDivElement);
const addButton = element("add-button", HTMLButtonElement);
const input = element("text", HTMLInputElement);
const list = element("notes", HTMLUListElement);
const empty = element("empty", HTMLParagraphElement);
const status = element("status", HTMLParagraphElement);

let current: SatelliteContext = { project: null, workspace: null };
let notes: Note[] = [];
let loads = 0;
let readable = false;

function say(message: string): void {
  status.textContent = message;
}

function noteRow(note: Note): HTMLLIElement {
  const row = document.createElement("li");
  row.className = "sat-row note";

  const label = document.createElement("label");
  label.className = "note-label";
  const box = document.createElement("input");
  box.type = "checkbox";
  box.className = "sat-checkbox";
  box.checked = note.done;
  box.dataset["focus"] = `${note.id}:box`;
  box.addEventListener("change", () => void save(toggleNote(notes, note.id)));
  const text = document.createElement("span");
  text.className = note.done ? "note-text is-done" : "note-text";
  text.textContent = note.text;
  label.append(box, text);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "sat-button sat-ghost sat-small";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", `Remove ${note.text}`);
  remove.dataset["focus"] = `${note.id}:remove`;
  remove.addEventListener("click", () => void save(removeNote(notes, note.id)));

  row.append(label, remove);
  return row;
}

function render(context: SatelliteContext): void {
  const project = context.project;
  projectName.textContent = project ? project.name : "Starter";
  form.hidden = project === null;
  for (const control of form.querySelectorAll("input, button")) {
    (control as HTMLInputElement | HTMLButtonElement).disabled = !readable;
  }
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const focusKey = focused && list.contains(focused) ? focused.dataset["focus"] : undefined;
  list.replaceChildren(...notes.map(noteRow));
  if (focusKey !== undefined) {
    const again = list.querySelector<HTMLElement>(`[data-focus="${CSS.escape(focusKey)}"]`);
    (again ?? input).focus();
  }
  const open = notes.filter((note) => !note.done).length;
  count.textContent = project ? `${open} open of ${notes.length}` : "";
  empty.hidden = project !== null && notes.length > 0;
  empty.textContent = project
    ? "No notes yet. Add the first one above."
    : "Pick a project in Satellite to keep notes for it.";
}

async function load(context: SatelliteContext): Promise<void> {
  const ticket = ++loads;
  if (context.project?.id !== current.project?.id) {
    notes = [];
    readable = false;
  }
  current = context;
  render(context);
  if (context.project === null) return;
  try {
    const text = await satellite.store.read(notesFile);
    if (ticket !== loads) return;
    notes = parseNotes(text);
    readable = true;
    say("");
  } catch (error) {
    if (ticket !== loads) return;
    say(`Couldn't read your notes. ${error instanceof Error ? error.message : ""}`.trim());
  }
  render(current);
}

async function save(next: Note[]): Promise<void> {
  const project = current.project;
  if (project === null) return;
  notes = next;
  render(current);
  try {
    await satellite.store.write(notesFile, serializeNotes(next), { project: project.id });
  } catch (error) {
    if (project.id !== current.project?.id) return;
    await load(current);
    say(`Couldn't save. ${error instanceof Error ? error.message : ""}`.trim());
  }
}

// Views run in a frame without allow-forms, so a form submit is blocked and the add is wired by hand.
function add(): void {
  const next = addNote(notes, input.value, crypto.randomUUID());
  if (next === notes) return;
  input.value = "";
  void save(next);
}

addButton.addEventListener("click", add);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.isComposing) add();
});

satellite.onContext((context) => {
  if (context.project?.id === current.project?.id) {
    current = context;
    render(context);
  } else {
    void load(context);
  }
});

satellite.store.onChange((change) => {
  if (change.name === notesFile && change.project === current.project?.id) void load(current);
});

void satellite.context().then(load);
