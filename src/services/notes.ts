import { invoke } from "@tauri-apps/api/core";

export interface Note {
  path: string;
  title: string;
  content: string;
}

export function saveNote(
  path: string | null,
  title: string,
  content: string,
  dir: string | null,
): Promise<string> {
  return invoke("save_note", { path, title, content, dir });
}

export function readNote(path: string): Promise<Note> {
  return invoke("read_note", { path });
}

export interface NoteMeta {
  path: string;
  title: string;
  preview: string;
  modifiedMs: number;
}

export function deleteNote(path: string): Promise<void> {
  return invoke("delete_note", { path });
}

export function listNotes(
  query?: string,
  dir?: string | null,
): Promise<NoteMeta[]> {
  return invoke("list_notes", { query: query || null, dir: dir ?? null });
}

export function takePendingFile(): Promise<string | null> {
  return invoke("take_pending_file");
}

export function notesDirPath(dir?: string | null): Promise<string> {
  return invoke("notes_dir_path", { dir: dir ?? null });
}
