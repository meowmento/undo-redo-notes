<script setup lang="ts">
  import BaseButton from '~/components/ui/BaseButton.vue';

  const emits = defineEmits<{
    (e: 'save'): void;
    (e: 'cancel'): void;
    (e: 'undo'): void;
    (e: 'redo'): void;
    (e: 'delete'): void;
  }>();

  const props = defineProps<{
    canRedo: boolean;
    canUndo: boolean;
    canDelete: boolean;
    hasUnsavedChanges: boolean;
  }>();

  const { canDelete, canRedo, canUndo, hasUnsavedChanges } = toRefs(props);

  const cancelHandler = async () => {
    if (hasUnsavedChanges.value) {
      const { confirm } = useConfirmModal();

      const isConfirmed = await confirm({
        title: 'Отмена изменений',
        message:
          'У вас есть несохраненные изменения. Вы уверены, что хотите выйти? Все внесенные правки будут потеряны.',
      });

      if (isConfirmed) {
        emits('cancel');
      }
    } else {
      emits('cancel');
    }
  };

  const deleteHandler = async () => {
    const { confirm } = useConfirmModal();

    const isConfirmed = await confirm({
      title: 'Удаление заметки',
      message: 'Вы уверены, что хотите полностью удалить эту заметку?',
      confirmText: 'Удалить',
    });

    if (isConfirmed) {
      emits('delete');
    }
  };
</script>
<template>
  <header class="editor-toolbar">
    <div class="editor-toolbar__cancel">
      <BaseButton variant="secondary" @click="cancelHandler"> Отменить редактирование </BaseButton>
    </div>
    <div class="editor-toolbar__history">
      <BaseButton variant="secondary" :disabled="!canUndo" @click="$emit('undo')">
        Отменить
      </BaseButton>
      <BaseButton variant="secondary" :disabled="!canRedo" @click="$emit('redo')">
        Повторить
      </BaseButton>
    </div>
    <div class="editor-toolbar__actions">
      <BaseButton v-if="canDelete" variant="danger" @click="deleteHandler"> Удалить </BaseButton>
      <BaseButton variant="primary" @click="$emit('save')"> Сохранить </BaseButton>
    </div>
  </header>
</template>
<style lang="scss" scoped>
  .editor-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 20px;
    background: #ffffff;
    border-radius: 8px;

    &__history,
    &__actions {
      display: flex;
      gap: 8px;
    }
  }
</style>
