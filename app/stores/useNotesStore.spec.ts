import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useNotesStore } from '~/stores/useNotesStore';
import type { Note } from '~/types/note';

const setItemMock = vi.fn();
const subscribeMock = vi.fn(() => vi.fn());

vi.stubGlobal('useLocalStorage', () => ({
  getItem: <T>(_key: string, defaultValue: T): T => defaultValue,
  setItem: setItemMock,
}));

vi.stubGlobal('subscribe', subscribeMock);
vi.stubGlobal('onScopeDispose', vi.fn());

const createNote = (overrides: Partial<Note> = {}): Note => ({
  id: crypto.randomUUID(),
  title: 'Test note',
  todos: [],
  ...overrides,
});

describe('useNotesStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    setItemMock.mockClear();
    subscribeMock.mockClear();
  });

  describe('notes', () => {
    it('начинает с пустого списка заметок', () => {
      const store = useNotesStore();

      expect(store.notes).toEqual([]);
      expect(store.isInitialized).toBe(true);
    });

    it('сохраняет новую заметку', () => {
      const store = useNotesStore();
      const note = createNote();

      store.saveNote(note);

      expect(store.notes).toHaveLength(1);
      expect(store.notes[0]).toEqual(note);
    });

    it('обновляет существующую заметку, а не создает новую', () => {
      const store = useNotesStore();

      const note = createNote({
        title: 'Original',
      });

      store.saveNote(note);

      const updatedNote = {
        ...note,
        title: 'Updated',
      };

      store.saveNote(updatedNote);

      expect(store.notes).toHaveLength(1);
      expect(store.notes[0]).toEqual(updatedNote);
    });

    it('получает заметку по id', () => {
      const store = useNotesStore();

      const note = createNote();

      store.saveNote(note);

      expect(store.getNoteById(note.id)).toEqual(note);
    });

    it('возвращает undefined для несуществующей заметки', () => {
      const store = useNotesStore();

      expect(store.getNoteById('unknown-id')).toBeUndefined();
    });

    it('возвращает копию заметки, а не оригинальный объект', () => {
      const store = useNotesStore();

      const note = createNote({
        title: 'Original',
        todos: [
          {
            id: 'todo-1',
            text: 'Todo',
            completed: false,
          },
        ],
      });

      store.saveNote(note);

      const result = store.getNoteById(note.id)!;

      result.title = 'Changed';
      result.todos[0]!.text = 'Changed todo';

      expect(store.getNoteById(note.id)).toEqual(note);
    });

    it('удаляет заметку', () => {
      const store = useNotesStore();

      const note = createNote();

      store.saveNote(note);
      store.deleteNote(note.id);

      expect(store.notes).toHaveLength(0);
      expect(store.getNoteById(note.id)).toBeUndefined();
    });
  });

  describe('drafts', () => {
    it('сохраняет черновик', () => {
      const store = useNotesStore();

      const note = createNote({
        title: 'Draft title',
      });

      store.saveDraft(note);

      const draft = store.getDraftById(note.id);

      expect(draft).toBeDefined();
      expect(draft?.note).toEqual(note);
      expect(draft?.updatedAt).toEqual(expect.any(Number));
    });

    it('получает черновик по id', () => {
      const store = useNotesStore();

      const note = createNote();

      store.saveDraft(note);

      expect(store.getDraftById(note.id)?.note).toEqual(note);
    });

    it('возвращает undefined для несуществующего черновика', () => {
      const store = useNotesStore();

      expect(store.getDraftById('unknown-id')).toBeUndefined();
    });

    it('обновляет существующий черновик', () => {
      const store = useNotesStore();

      const note = createNote({
        title: 'First version',
      });

      store.saveDraft(note);

      const updatedDraft = {
        ...note,
        title: 'Second version',
      };

      store.saveDraft(updatedDraft);

      const draft = store.getDraftById(note.id);

      expect(draft?.note).toEqual(updatedDraft);
    });

    it('хранит черновики разных заметок независимо', () => {
      const store = useNotesStore();

      const note1 = createNote({
        id: 'note-1',
        title: 'Note 1',
      });

      const note2 = createNote({
        id: 'note-2',
        title: 'Note 2',
      });

      store.saveDraft(note1);
      store.saveDraft(note2);

      expect(store.getDraftById(note1.id)?.note).toEqual(note1);
      expect(store.getDraftById(note2.id)?.note).toEqual(note2);
    });

    it('удаляет черновик', () => {
      const store = useNotesStore();

      const note = createNote();

      store.saveDraft(note);
      store.clearDraft(note.id);

      expect(store.getDraftById(note.id)).toBeUndefined();
    });

    it('возвращает копию черновика, а не объект из хранилища', () => {
      const store = useNotesStore();

      const note = createNote({
        title: 'Original',
        todos: [
          {
            id: 'todo-1',
            text: 'Todo',
            completed: false,
          },
        ],
      });

      store.saveDraft(note);

      const draft = store.getDraftById(note.id)!;

      draft.note.title = 'Changed';
      draft.note.todos[0]!.text = 'Changed todo';

      expect(store.getDraftById(note.id)?.note).toEqual(note);
    });
  });

  describe('связь заметок и черновиков', () => {
    it('удаляет черновик при сохранении заметки', () => {
      const store = useNotesStore();

      const note = createNote({
        title: 'Draft',
      });

      store.saveDraft(note);

      expect(store.getDraftById(note.id)).toBeDefined();

      const savedNote = {
        ...note,
        title: 'Saved',
      };

      store.saveNote(savedNote);

      expect(store.getDraftById(note.id)).toBeUndefined();
      expect(store.getNoteById(note.id)).toEqual(savedNote);
    });

    it('удаляет черновик при удалении заметки', () => {
      const store = useNotesStore();

      const note = createNote();

      store.saveNote(note);
      store.saveDraft(note);

      expect(store.getDraftById(note.id)).toBeDefined();

      store.deleteNote(note.id);

      expect(store.getNoteById(note.id)).toBeUndefined();
      expect(store.getDraftById(note.id)).toBeUndefined();
    });

    it('не удаляет черновик другой заметки при сохранении заметки', () => {
      const store = useNotesStore();

      const note1 = createNote({
        id: 'note-1',
      });

      const note2 = createNote({
        id: 'note-2',
      });

      store.saveDraft(note1);
      store.saveDraft(note2);

      store.saveNote(note1);

      expect(store.getDraftById(note1.id)).toBeUndefined();
      expect(store.getDraftById(note2.id)?.note).toEqual(note2);
    });

    it('не удаляет черновик другой заметки при удалении заметки', () => {
      const store = useNotesStore();

      const note1 = createNote({
        id: 'note-1',
      });

      const note2 = createNote({
        id: 'note-2',
      });

      store.saveNote(note1);
      store.saveNote(note2);

      store.saveDraft(note1);
      store.saveDraft(note2);

      store.deleteNote(note1.id);

      expect(store.getDraftById(note1.id)).toBeUndefined();
      expect(store.getDraftById(note2.id)?.note).toEqual(note2);
    });
  });

  describe('localStorage', () => {
    it('сохраняет данные в localStorage после изменения заметки', () => {
      const store = useNotesStore();

      const note = createNote();

      store.saveNote(note);

      expect(setItemMock).toHaveBeenCalled();
    });

    it('сохраняет данные в localStorage после изменения черновика', () => {
      const store = useNotesStore();

      const note = createNote();

      store.saveDraft(note);

      expect(setItemMock).toHaveBeenCalled();
    });

    it('сохраняет данные в localStorage после удаления заметки', () => {
      const store = useNotesStore();

      const note = createNote();

      store.saveNote(note);
      setItemMock.mockClear();

      store.deleteNote(note.id);

      expect(setItemMock).toHaveBeenCalled();
    });

    it('сохраняет данные в localStorage после удаления черновика', () => {
      const store = useNotesStore();

      const note = createNote();

      store.saveDraft(note);
      setItemMock.mockClear();

      store.clearDraft(note.id);

      expect(setItemMock).toHaveBeenCalled();
    });
  });
});
