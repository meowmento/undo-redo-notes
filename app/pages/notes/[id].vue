<script setup lang="ts">
  import { onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import { useNotesStore } from '~/stores/useNotesStore';
  import { useConfirmModal } from '~/composables/useConfirmModal';
  import type { Note } from '~/types/note';
  import NoteEditor from '~/components/notes/NoteEditor.vue';
  import { NEW_NOTE_CREATE_KEY } from '~/consts';

  definePageMeta({
    layout: 'notes',
  });

  const route = useRoute();
  const notesStore = useNotesStore();
  const { confirm } = useConfirmModal();

  const noteId = route.params.id as string;
  const isNewNote = noteId === NEW_NOTE_CREATE_KEY;
  const existingNote = isNewNote ? undefined : notesStore.getNoteById(noteId);

  if (!isNewNote && !existingNote) {
    throw showError({ statusCode: 404, statusMessage: 'Заметка не найдена', fatal: true });
  }

  const initialNote: Note =
    isNewNote || !existingNote ? { id: NEW_NOTE_CREATE_KEY, title: '', todos: [] } : existingNote;

  const draft = ref<Note | null>(null);

  const isReady = ref(false);

  const navigateToHome = () => {
    navigateTo('/');
  };

  const cancelHandler = () => {
    notesStore.clearDraft(initialNote.id);
    navigateToHome();
  };

  const deleteHandler = (noteId: string) => {
    notesStore.deleteNote(noteId);
    navigateToHome();
  };

  const saveHandler = (note: Note) => {
    const draftId = note.id;

    if (note.id === NEW_NOTE_CREATE_KEY) {
      note.id = crypto.randomUUID();
    }

    notesStore.saveNote(note, draftId);
    navigateToHome();
  };

  onMounted(async () => {
    const activeDraft = notesStore.getDraftById(noteId);

    if (activeDraft) {
      const isDraftForThisPage =
        (isNewNote && activeDraft.note.id === NEW_NOTE_CREATE_KEY) ||
        (!isNewNote && activeDraft.note.id === noteId);

      if (isDraftForThisPage) {
        const isConfirmed = await confirm({
          title: 'Черновик',
          message: 'Найден несохраненный черновик. Восстановить?',
          isConfirmDanger: false,
        });

        if (isConfirmed) {
          draft.value = activeDraft.note;
        } else {
          notesStore.clearDraft(noteId);
        }
      }
    }

    isReady.value = true;
  });
</script>

<template>
  <NoteEditor
    v-if="isReady"
    :note="initialNote"
    :draft="draft"
    :is-existing-note="!!existingNote"
    @save="saveHandler"
    @delete="deleteHandler"
    @cancel="cancelHandler"
  />
</template>

<style lang="scss" scoped></style>
