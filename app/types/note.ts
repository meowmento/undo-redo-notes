export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Note {
  id: string;
  title: string;
  todos: TodoItem[];
}

export interface DraftNote {
  note: Note;
  updatedAt: number;
}

export interface StorageSchema {
  version: number;
  notes: Note[];
  drafts: Record<string, DraftNote>;
}
