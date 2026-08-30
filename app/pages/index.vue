<script setup lang="ts">
  import { useNotesStore } from '~/stores/useNotesStore';
  import NoteCard from '~/components/notes/NoteCard.vue';
  import BaseButton from '~/components/ui/BaseButton.vue';
  import { NEW_NOTE_CREATE_KEY } from '~/consts';
  import { useConfirmModal } from '~/composables/useConfirmModal';

  definePageMeta({
    layout: 'notes',
  });

  const notesStore = useNotesStore();
  const { confirm } = useConfirmModal();

  const goToCreateNote = () => {
    navigateTo(`/notes/${NEW_NOTE_CREATE_KEY}`);
  };

  const goToEditNote = (id: string) => {
    navigateTo(`/notes/${id}`);
  };

  const deleteNote = async (id: string) => {
    const isConfirmed = await confirm({
      title: 'Удаление',
      message: 'Вы уверены, что хотите полностью удалить эту заметку?',
      confirmText: 'Удалить',
    });

    if (isConfirmed) {
      notesStore.deleteNote(id);
    }
  };
</script>

<template>
  <div class="notes-page">
    <header class="notes-page__header">
      <h1 class="notes-page__title">Заметки (undo/redo)</h1>
      <BaseButton variant="primary" @click="goToCreateNote"> Создать заметку </BaseButton>
    </header>
    <div v-if="!notesStore.isInitialized" class="notes-page__loading">Загрузка заметок...</div>
    <div v-else-if="notesStore.notes.length > 0" class="notes-page__list">
      <NoteCard
        v-for="note in notesStore.notes"
        :key="note.id"
        :note="note"
        @edit="goToEditNote"
        @delete="deleteNote"
      />
    </div>
    <div v-else class="notes-page__empty">
      <p class="notes-page__empty-text">У вас пока нет созданных заметок</p>
    </div>
  </div>
</template>
<style lang="scss" scoped>
  .notes-page {
    &__header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding: 20px;
      background: #fff;
      border-radius: 8px;
    }
    &__title {
      margin: 0;
      font-size: 1.8rem;
    }
    &__list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 16px;
    }
    &__loading,
    &__empty {
      padding: 24px 12px;
      background: #fff;
      border-radius: 8px;
      color: grey;
      text-align: center;
    }
    &__empty-text {
      margin: 0;
    }
  }
</style>
