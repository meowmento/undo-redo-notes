<script setup lang="ts">
  const emit = defineEmits<{
    (e: 'change', value: string): void;
  }>();

  defineProps<{
    placeholder?: string;
  }>();

  const inputModel = defineModel({ default: '' });

  const onChange = (event: Event) => {
    const value = (event.target as HTMLInputElement).value;
    emit('change', value);
  };
</script>

<template>
  <input type="text" v-model="inputModel" :placeholder="placeholder" @change="onChange" />
</template>

<style lang="scss" scoped>
  input {
    width: 100%;
    padding: 6px 8px;
    font-size: 0.8rem;
    border: 1px solid lightgrey;
    border-radius: 6px;
    outline: none;
  }
</style>
