import { describe, it, expect } from 'vitest';
import { useNoteHistory } from '~/composables/useNoteHistory';
import type { Note, TodoItem } from '~/types/note';
import { getDeepClone } from '~/utils/getDeepClone';

describe('useNoteHistory', () => {
  const createNote = (): Note => ({
    id: 'note-1',
    title: 'Initial title',
    todos: [
      {
        id: 'todo-1',
        text: 'First todo',
        completed: false,
      },
      {
        id: 'todo-2',
        text: 'Second todo',
        completed: true,
      },
    ],
  });

  it('инициализируется с копией исходной заметки', () => {
    const initialNote = createNote();
    const history = useNoteHistory(initialNote);

    expect(history.note.value).toEqual(initialNote);
    expect(history.canUndo.value).toBe(false);
    expect(history.canRedo.value).toBe(false);
    expect(history.undoStack.value).toHaveLength(0);
    expect(history.redoStack.value).toHaveLength(0);

    expect(history.note.value).not.toBe(initialNote);
    expect(history.note.value.todos).not.toBe(initialNote.todos);
  });

  it('не изменяет исходную заметку при изменениях', () => {
    const initialNote = createNote();
    const history = useNoteHistory(initialNote);

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Changed title',
    });

    expect(history.note.value.title).toBe('Changed title');
    expect(initialNote.title).toBe('Initial title');
  });

  it('добавляет изменение заголовка в историю', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Changed title',
    });

    expect(history.note.value.title).toBe('Changed title');
    expect(history.undoStack.value).toHaveLength(1);
    expect(history.canUndo.value).toBe(true);
    expect(history.redoStack.value).toHaveLength(0);
    expect(history.canRedo.value).toBe(false);
  });

  it('добавляет todo в указанную позицию', () => {
    const history = useNoteHistory(createNote());

    const newTodo: TodoItem = {
      id: 'todo-3',
      text: 'New todo',
      completed: false,
    };

    history.commit({
      type: 'add-todo',
      todo: newTodo,
      index: 1,
    });

    expect(history.note.value.todos.map(todo => todo.id)).toEqual(['todo-1', 'todo-3', 'todo-2']);
  });

  it('удаляет todo', () => {
    const history = useNoteHistory(createNote());

    const todo = history.note.value.todos[0]!;

    history.commit({
      type: 'remove-todo',
      todo,
      index: 0,
    });

    expect(history.note.value.todos.map(todo => todo.id)).toEqual(['todo-2']);
  });

  it('переключает completed у todo', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'toggle-todo',
      id: 'todo-1',
    });

    expect(history.note.value.todos[0]!.completed).toBe(true);
  });

  it('изменяет текст todo', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'edit-text-todo',
      id: 'todo-1',
      oldText: 'First todo',
      newText: 'Changed todo',
    });

    expect(history.note.value.todos[0]!.text).toBe('Changed todo');
  });

  it('undo отменяет последнее изменение', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Changed title',
    });

    history.undo();

    expect(history.note.value.title).toBe('Initial title');
    expect(history.undoStack.value).toHaveLength(0);
    expect(history.redoStack.value).toHaveLength(1);
    expect(history.canUndo.value).toBe(false);
    expect(history.canRedo.value).toBe(true);
  });

  it('redo возвращает отмененное изменение', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Changed title',
    });

    history.undo();
    history.redo();

    expect(history.note.value.title).toBe('Changed title');
    expect(history.undoStack.value).toHaveLength(1);
    expect(history.redoStack.value).toHaveLength(0);
    expect(history.canUndo.value).toBe(true);
    expect(history.canRedo.value).toBe(false);
  });

  it('новое изменение после undo очищает redo историю', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Title 1',
    });

    history.commit({
      type: 'set-title',
      oldTitle: 'Title 1',
      newTitle: 'Title 2',
    });

    history.undo();

    expect(history.note.value.title).toBe('Title 1');
    expect(history.canRedo.value).toBe(true);

    history.commit({
      type: 'set-title',
      oldTitle: 'Title 1',
      newTitle: 'Title 3',
    });

    expect(history.note.value.title).toBe('Title 3');
    expect(history.redoStack.value).toHaveLength(0);
    expect(history.canRedo.value).toBe(false);
  });

  it('корректно выполняет несколько undo подряд', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Title 1',
    });

    history.commit({
      type: 'set-title',
      oldTitle: 'Title 1',
      newTitle: 'Title 2',
    });

    history.commit({
      type: 'set-title',
      oldTitle: 'Title 2',
      newTitle: 'Title 3',
    });

    history.undo();
    expect(history.note.value.title).toBe('Title 2');

    history.undo();
    expect(history.note.value.title).toBe('Title 1');

    history.undo();
    expect(history.note.value.title).toBe('Initial title');

    expect(history.canUndo.value).toBe(false);
    expect(history.redoStack.value).toHaveLength(3);
  });

  it('корректно выполняет несколько redo подряд', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Title 1',
    });

    history.commit({
      type: 'set-title',
      oldTitle: 'Title 1',
      newTitle: 'Title 2',
    });

    history.commit({
      type: 'set-title',
      oldTitle: 'Title 2',
      newTitle: 'Title 3',
    });

    history.undo();
    history.undo();
    history.undo();

    history.redo();
    expect(history.note.value.title).toBe('Title 1');

    history.redo();
    expect(history.note.value.title).toBe('Title 2');

    history.redo();
    expect(history.note.value.title).toBe('Title 3');

    expect(history.canRedo.value).toBe(false);
    expect(history.undoStack.value).toHaveLength(3);
  });

  it('undo для add-todo удаляет добавленный todo', () => {
    const history = useNoteHistory(createNote());

    const newTodo: TodoItem = {
      id: 'todo-3',
      text: 'New todo',
      completed: false,
    };

    history.commit({
      type: 'add-todo',
      todo: newTodo,
      index: 1,
    });

    history.undo();

    expect(history.note.value.todos.map(todo => todo.id)).toEqual(['todo-1', 'todo-2']);
  });

  it('redo для add-todo снова добавляет todo', () => {
    const history = useNoteHistory(createNote());

    const newTodo: TodoItem = {
      id: 'todo-3',
      text: 'New todo',
      completed: false,
    };

    history.commit({
      type: 'add-todo',
      todo: newTodo,
      index: 1,
    });

    history.undo();
    history.redo();

    expect(history.note.value.todos.map(todo => todo.id)).toEqual(['todo-1', 'todo-3', 'todo-2']);
  });

  it('undo для remove-todo восстанавливает todo на исходную позицию', () => {
    const history = useNoteHistory(createNote());

    const todo = history.note.value.todos[1]!;

    history.commit({
      type: 'remove-todo',
      todo,
      index: 1,
    });

    history.undo();

    expect(history.note.value.todos.map(todo => todo.id)).toEqual(['todo-1', 'todo-2']);
  });

  it('undo для toggle-todo возвращает исходное значение', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'toggle-todo',
      id: 'todo-1',
    });

    expect(history.note.value.todos[0]!.completed).toBe(true);

    history.undo();

    expect(history.note.value.todos[0]!.completed).toBe(false);
  });

  it('undo для edit-text-todo возвращает старый текст', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'edit-text-todo',
      id: 'todo-1',
      oldText: 'First todo',
      newText: 'Changed todo',
    });

    history.undo();

    expect(history.note.value.todos[0]!.text).toBe('First todo');
  });

  it('undo при пустой истории ничего не делает', () => {
    const history = useNoteHistory(createNote());

    const before = getDeepClone(history.note.value);

    history.undo();

    expect(history.note.value).toEqual(before);
    expect(history.canUndo.value).toBe(false);
    expect(history.canRedo.value).toBe(false);
  });

  it('redo при пустой истории ничего не делает', () => {
    const history = useNoteHistory(createNote());

    const before = getDeepClone(history.note.value);

    history.redo();

    expect(history.note.value).toEqual(before);
    expect(history.canUndo.value).toBe(false);
    expect(history.canRedo.value).toBe(false);
  });

  it('соблюдает ограничение capacity', () => {
    const history = useNoteHistory(createNote(), { capacity: 2 });

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Title 1',
    });

    history.commit({
      type: 'set-title',
      oldTitle: 'Title 1',
      newTitle: 'Title 2',
    });

    history.commit({
      type: 'set-title',
      oldTitle: 'Title 2',
      newTitle: 'Title 3',
    });

    expect(history.undoStack.value).toHaveLength(2);

    history.undo();
    expect(history.note.value.title).toBe('Title 2');

    history.undo();
    expect(history.note.value.title).toBe('Title 1');

    expect(history.canUndo.value).toBe(false);
  });

  it('reset возвращает исходное состояние и очищает историю', () => {
    const history = useNoteHistory(createNote());

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Changed title',
    });

    history.reset();

    expect(history.note.value.title).toBe('Initial title');
    expect(history.undoStack.value).toHaveLength(0);
    expect(history.redoStack.value).toHaveLength(0);
    expect(history.canUndo.value).toBe(false);
    expect(history.canRedo.value).toBe(false);
  });

  it('reset может установить новое состояние заметки', () => {
    const history = useNoteHistory(createNote());

    const newNote: Note = {
      id: 'note-2',
      title: 'New note',
      todos: [],
    };

    history.commit({
      type: 'set-title',
      oldTitle: 'Initial title',
      newTitle: 'Changed title',
    });

    history.reset(newNote);

    expect(history.note.value).toEqual(newNote);
    expect(history.undoStack.value).toHaveLength(0);
    expect(history.redoStack.value).toHaveLength(0);
  });
});
