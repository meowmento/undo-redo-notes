import { useNoteHistory } from './useNoteHistory';
import type { Note, TodoItem } from '~/types/note';

export function useNoteEditor(savedNote: Note, draftNote: Note | null) {
  const history = useNoteHistory(draftNote ?? savedNote);

  function setTitle(newTitle: string) {
    if (history.note.value.title === newTitle) return;

    history.commit({
      type: 'set-title',
      oldTitle: history.note.value.title,
      newTitle,
    });
  }

  function addTodo(todo: TodoItem, index: number) {
    history.commit({
      type: 'add-todo',
      todo,
      index,
    });
  }

  function removeTodo(id: string) {
    const index = history.note.value.todos.findIndex(todo => todo.id === id);

    if (index === -1) return;

    const todo = history.note.value.todos[index];

    if (!todo) return;

    history.commit({
      type: 'remove-todo',
      todo,
      index,
    });
  }

  function toggleTodo(id: string) {
    history.commit({
      type: 'toggle-todo',
      id,
    });
  }

  function editTodoText(id: string, newText: string) {
    const todo = history.note.value.todos.find(todo => todo.id === id);

    if (!todo) return;

    history.commit({
      type: 'edit-text-todo',
      id,
      oldText: todo.text,
      newText,
    });
  }

  function isNotesEqual(first: Note, second: Note): boolean {
    if (first.id !== second.id) return false;
    if (first.title !== second.title) return false;

    if (first.todos.length !== second.todos.length) {
      return false;
    }

    return first.todos.every((todo, index) => {
      const otherTodo = second.todos[index];

      return (
        otherTodo &&
        todo.id === otherTodo.id &&
        todo.text === otherTodo.text &&
        todo.completed === otherTodo.completed
      );
    });
  }

  const hasChanges = computed<boolean>(() => !isNotesEqual(savedNote, history.note.value));

  function setupKeyboardShortcuts() {
    if (!import.meta.client) return;

    const keyDownHandler = (event: KeyboardEvent) => {
      const isCmdOrCtrlKey = event.metaKey || event.ctrlKey;

      if (!isCmdOrCtrlKey) return;

      const target = event.target as HTMLElement | null;

      if (!target) return;

      const tag = target.tagName?.toLowerCase();
      const isInputTag = tag === 'input' || tag === 'textarea';

      if (isInputTag) return;

      const isShiftKey = event.shiftKey;

      const key = event.key.toLowerCase();

      if (key === 'z') {
        if (isShiftKey) {
          if (history.canRedo.value) {
            event.preventDefault();
            history.redo();
          }
        } else {
          if (history.canUndo.value) {
            event.preventDefault();
            history.undo();
          }
        }
      }
    };

    window.addEventListener('keydown', keyDownHandler);

    onScopeDispose(() => {
      window.removeEventListener('keydown', keyDownHandler);
    });
  }

  setupKeyboardShortcuts();

  return {
    note: history.note,
    hasChanges,

    setTitle,
    addTodo,
    removeTodo,
    toggleTodo,
    editTodoText,

    undo: history.undo,
    redo: history.redo,
    undoStack: history.undoStack,
    redoStack: history.redoStack,

    canUndo: history.canUndo,
    canRedo: history.canRedo,

    reset: history.reset,
  };
}
