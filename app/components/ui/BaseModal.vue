<script setup lang="ts">
  import { ref, watch, nextTick } from 'vue';

  const emit = defineEmits<{
    (e: 'close'): void;
  }>();

  const props = defineProps<{
    isOpen: boolean;
    title?: string;
  }>();

  const dialogRef = ref<HTMLDialogElement | null>(null);

  watch(
    () => props.isOpen,
    async isOpen => {
      await nextTick();

      if (!dialogRef.value) return;

      if (isOpen) {
        if (!dialogRef.value.open) {
          dialogRef.value.showModal();
        }
      } else {
        if (dialogRef.value.open) {
          dialogRef.value.close();
        }
      }
    },
    { immediate: true }
  );

  const handleCancel = (e: Event) => {
    e.preventDefault();
    emit('close');
  };

  const handleBackdropClick = (e: MouseEvent) => {
    if (e.target === dialogRef.value) {
      emit('close');
    }
  };
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialogRef" class="modal" @cancel="handleCancel" @click="handleBackdropClick">
      <div class="modal__container">
        <header v-if="title" class="modal__header">
          <h3 id="modal-title" class="base-modal__title">
            {{ title }}
          </h3>

          <button type="button" class="modal__close" aria-label="Закрыть" @click="emit('close')">
            &times;
          </button>
        </header>

        <div v-if="$slots['default']" class="modal__body">
          <slot />
        </div>

        <footer v-if="$slots['footer']" class="modal__footer">
          <slot name="footer" />
        </footer>
      </div>
    </dialog>
  </Teleport>
</template>

<style lang="scss" scoped>
  .modal {
    max-width: 450px;
    margin: auto;
    border: none;
    border-radius: 6px;
    background: #fff;

    &::backdrop {
      background: rgba(0, 0, 0, 0.5);
    }

    &__container {
      padding: 16px;
    }

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    &__title {
      margin: 0;
    }

    &__close {
      border: none;
      background: none;
      font-size: 1.5rem;
      cursor: pointer;
    }

    &__footer {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 16px;
    }
  }
</style>
