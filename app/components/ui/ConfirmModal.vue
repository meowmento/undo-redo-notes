<script setup lang="ts">
  import BaseButton from './BaseButton.vue';
  import BaseModal from './BaseModal.vue';
  import { useConfirmModal } from '../../composables/useConfirmModal';

  const { state, resolve } = useConfirmModal();
</script>

<template>
  <BaseModal
    :is-open="state.isOpen"
    :title="state.options.title || 'Подтверждение'"
    @close="resolve(false)"
  >
    <p>{{ state.options.message }}</p>

    <template #footer>
      <BaseButton variant="secondary" @click="resolve(false)">
        {{ state.options.cancelText }}
      </BaseButton>
      <BaseButton
        :variant="state.options.isConfirmDanger ? 'danger' : 'primary'"
        @click="resolve(true)"
      >
        {{ state.options.confirmText }}
      </BaseButton>
    </template>
  </BaseModal>
</template>

<style lang="scss" scoped></style>
