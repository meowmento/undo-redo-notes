<script setup lang="ts">
  interface Props {
    variant?: 'primary' | 'secondary' | 'danger';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
  }

  withDefaults(defineProps<Props>(), {
    variant: 'primary',
    type: 'button',
    disabled: false,
  });
</script>

<template>
  <button class="button" :class="`button--${variant}`" :type="type" :disabled="disabled">
    <slot />
  </button>
</template>

<style lang="scss" scoped>
  .button {
    padding: 6px 12px;
    border: 1px solid transparent;
    border-radius: 9px;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    &--primary {
      background-color: #2746f5;
      color: #ffffff;

      &:hover:not(:disabled) {
        background-color: #2541e6;
      }
    }

    &--secondary {
      background-color: #fcfcfc;
      color: #000000;
      border-color: #d6d6d6;

      &:hover:not(:disabled) {
        background-color: #f2f2f2;
      }
    }

    &--danger {
      background-color: #ff4545;
      color: #ffffff;

      &:hover:not(:disabled) {
        background-color: #f23f3f;
      }
    }
  }
</style>
