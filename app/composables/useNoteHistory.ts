import { ref, computed } from 'vue';
import type { Note, TodoItem } from '~/types/note';
import { getDeepClone } from '~/utils/getDeepClone';

type SetTitleMutation = { type: 'set-title'; oldTitle: string; newTitle: string };
type AddTodoMutation = { type: 'add-todo'; todo: TodoItem; index: number };
type RemoveTodoMutation = { type: 'remove-todo'; todo: TodoItem; index: number };
type ToggleTodoMutation = { type: 'toggle-todo'; id: string };
type EditTodoTextMutation = {
  type: 'edit-text-todo';
  id: string;
  oldText: string;
  newText: string;
};

export type NoteMutation =
  | SetTitleMutation
  | AddTodoMutation
  | RemoveTodoMutation
  | ToggleTodoMutation
  | EditTodoTextMutation;

interface UseNoteHistoryOptions {
  capacity?: number;
}

export function useNoteHistory(initialNote: Note, options: UseNoteHistoryOptions = {}) {
  const { capacity = 50 } = options;

  const note = ref<Note>(getDeepClone(initialNote));

  const undoStack = ref<NoteMutation[]>([]);
  const redoStack = ref<NoteMutation[]>([]);

  const canUndo = computed(() => undoStack.value.length > 0);
  const canRedo = computed(() => redoStack.value.length > 0);

  const applyMutation = (mutation: NoteMutation, isUndo: boolean) => {
    switch (mutation.type) {
      case 'set-title':
        note.value.title = isUndo ? mutation.oldTitle : mutation.newTitle;
        break;

      case 'add-todo':
        if (isUndo) {
          const idx = note.value.todos.findIndex(t => t.id === mutation.todo.id);
          if (idx !== -1) note.value.todos.splice(idx, 1);
        } else {
          const targetIndex = Math.min(mutation.index, note.value.todos.length);
          note.value.todos.splice(targetIndex, 0, getDeepClone(mutation.todo));
        }
        break;

      case 'remove-todo':
        if (isUndo) {
          const targetIndex = Math.min(mutation.index, note.value.todos.length);
          note.value.todos.splice(targetIndex, 0, getDeepClone(mutation.todo));
        } else {
          const idx = note.value.todos.findIndex(t => t.id === mutation.todo.id);
          if (idx !== -1) note.value.todos.splice(idx, 1);
        }
        break;

      case 'toggle-todo': {
        const target = note.value.todos.find(t => t.id === mutation.id);
        if (target) {
          target.completed = !target.completed;
        }
        break;
      }

      case 'edit-text-todo': {
        const target = note.value.todos.find(t => t.id === mutation.id);
        if (target) {
          target.text = isUndo ? mutation.oldText : mutation.newText;
        }
        break;
      }
    }
  };

  const commit = (mutation: NoteMutation) => {
    applyMutation(mutation, false);
    undoStack.value.push(mutation);

    if (undoStack.value.length > capacity) {
      undoStack.value.shift();
    }

    redoStack.value = [];
  };

  const undo = () => {
    if (!canUndo.value) return;

    const lastMutation = undoStack.value.pop()!;
    applyMutation(lastMutation, true);
    redoStack.value.push(lastMutation);
  };

  const redo = () => {
    if (!canRedo.value) return;

    const nextMutation = redoStack.value.pop()!;
    applyMutation(nextMutation, false);
    undoStack.value.push(nextMutation);
  };

  const reset = (newNote?: Note) => {
    const targetNote = newNote ?? initialNote;

    note.value = getDeepClone(targetNote);
    undoStack.value = [];
    redoStack.value = [];
  };

  return {
    note,
    undoStack,
    redoStack,
    canUndo,
    canRedo,
    commit,
    undo,
    redo,
    reset,
  };
}
