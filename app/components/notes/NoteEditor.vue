<script setup lang="ts">
  import type { Note } from '~/types/note';
  import EditorForm from './EditorForm.vue';
  import EditorToolbar from './EditorToolbar.vue';
  import { useNoteEditor } from '~/composables/useNoteEditor';

  const emits = defineEmits<{
    (e: 'save', note: Note): void;
    (e: 'cancel'): void;
    (e: 'delete', id: string): void;
  }>();

  const props = defineProps<{
    note: Note;
    draft: Note | null;
    isExistingNote: boolean;
  }>();

  const notesStore = useNotesStore();

  const {
    note,
    hasChanges,
    canUndo,
    canRedo,
    setTitle,
    addTodo,
    removeTodo,
    toggleTodo,
    editTodoText,
    undo,
    redo,
  } = useNoteEditor(props.note, props.draft);

  const saveDraftDebounced = debounce((currentNote: Note) => {
    notesStore.saveDraft(currentNote);
  }, 800);

  const saveHandler = () => {
    saveDraftDebounced.cancel();
    emits('save', note.value);
  };

  const cancelHandler = () => {
    saveDraftDebounced.cancel();
    emits('cancel');
  };

  watch(
    note,
    updatedNote => {
      saveDraftDebounced(updatedNote);
    },
    { deep: true }
  );

  onUnmounted(() => {
    saveDraftDebounced.cancel();
  });
</script>
<template>
  <div class="editor">
    <EditorToolbar
      :can-undo="canUndo"
      :can-redo="canRedo"
      :can-delete="isExistingNote"
      :has-unsaved-changes="hasChanges"
      @cancel="cancelHandler"
      @save="saveHandler"
      @delete="emits('delete', note.id)"
      @redo="redo"
      @undo="undo"
    />
    <EditorForm
      :note="note"
      @add-todo="addTodo"
      @set-title="setTitle"
      @remove-todo="removeTodo"
      @toggle-todo="toggleTodo"
      @edit-todo-text="(id, newText) => editTodoText(id, newText)"
    />
  </div>
</template>
<style lang="scss" scoped>
  .editor {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
</style>
