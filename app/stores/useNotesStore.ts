import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Note, StorageSchema, DraftNote } from '~/types/note';
import { NOTES_SCHEMA_VERSION, NOTES_LS_KEY, NEW_NOTE_CREATE_KEY } from '~/consts';
import { getDeepClone } from '~/utils/getDeepClone';

export const useNotesStore = defineStore('notes', () => {
  const { getItem, setItem } = useLocalStorage();

  const notes = ref<Note[]>([]);
  let drafts: Record<string, DraftNote> = {};
  const isInitialized = ref(false);

  function saveToStorage() {
    const payload: StorageSchema = {
      version: NOTES_SCHEMA_VERSION,
      notes: notes.value,
      drafts: drafts,
    };

    setItem(NOTES_LS_KEY, payload);
  }

  function getNoteById(id: string): Note | undefined {
    const note = notes.value.find(n => n.id === id);
    return note ? getDeepClone(note) : undefined;
  }

  function saveNote(updatedNote: Note, draftId = updatedNote.id) {
    const index = notes.value.findIndex(n => n.id === updatedNote.id);

    if (index !== -1) {
      notes.value[index] = getDeepClone(updatedNote);
    } else {
      notes.value.push(getDeepClone(updatedNote));
    }

    delete drafts[draftId];

    saveToStorage();
  }

  function deleteNote(id: string) {
    notes.value = notes.value.filter(n => n.id !== id);
    delete drafts[id];
    saveToStorage();
  }

  function getDraftById(noteId: string): DraftNote | undefined {
    const draft = drafts[noteId];
    return draft ? getDeepClone(draft) : undefined;
  }

  function saveDraft(note: Note) {
    drafts[note.id] = {
      note: getDeepClone(note),
      updatedAt: Date.now(),
    };
    saveToStorage();
  }

  function clearDraft(noteId: string) {
    delete drafts[noteId];
    saveToStorage();
  }

  function cleanupHangingDrafts() {
    const noteIds = new Set(notes.value.map(note => note.id));
    let hasChanges = false;

    for (const draftId of Object.keys(drafts)) {
      const isNewNoteDraft = draftId === NEW_NOTE_CREATE_KEY;
      const isExistingNoteDraft = noteIds.has(draftId);

      if (!isNewNoteDraft && !isExistingNoteDraft) {
        delete drafts[draftId];
        hasChanges = true;
      }
    }

    return hasChanges;
  }

  function loadFromLS() {
    const defaultData: StorageSchema = {
      version: NOTES_SCHEMA_VERSION,
      notes: [],
      drafts: {},
    };

    const loadedData = getItem<StorageSchema>(NOTES_LS_KEY, defaultData);
    // по хорошему добавить runtime валидацию данных, например через zod

    if (loadedData.version !== NOTES_SCHEMA_VERSION) {
      console.warn('Версия схемы устарела.');
      isInitialized.value = true;
      // место для миграции
      return;
    }

    notes.value = loadedData.notes || [];
    drafts = loadedData.drafts || {};

    const draftsChanged = cleanupHangingDrafts();

    if (draftsChanged) {
      saveToStorage();
    }

    isInitialized.value = true;
  }

  function applySchemaData(data: StorageSchema | null) {
    if (!data) {
      notes.value = [];
      drafts = {};
      return;
    }

    if (data.version !== NOTES_SCHEMA_VERSION) {
      console.warn('Версия схемы устарела.');
      // место для миграции
      return;
    }

    notes.value = data.notes || [];
    drafts = data.drafts || {};
  }

  function initialize() {
    if (import.meta.client && !isInitialized.value) {
      const unsubscribe = subscribe<StorageSchema | null>(NOTES_LS_KEY, newData => {
        applySchemaData(newData);
      });

      loadFromLS();

      onScopeDispose(() => {
        unsubscribe();
      });
    }
  }

  initialize();

  return {
    notes,
    isInitialized,

    saveToStorage,

    getNoteById,
    saveNote,
    deleteNote,

    getDraftById,
    saveDraft,
    clearDraft,
  };
});
