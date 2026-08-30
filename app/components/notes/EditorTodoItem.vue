<script setup lang="ts">
  import type { TodoItem as TodoItemType } from '~/types/note';
  import BaseInput from '../ui/BaseInput.vue';
  import BaseButton from '../ui/BaseButton.vue';

  const emit = defineEmits<{
    (e: 'toggle', id: string): void;
    (e: 'commit-text', id: string, newText: string): void;
    (e: 'remove', id: string): void;
  }>();

  const props = defineProps<{
    todo: TodoItemType;
  }>();

  const onTextChange = (newText: string) => {
    if (props.todo.text !== newText) {
      emit('commit-text', props.todo.id, newText);
    }
  };
</script>

<template>
  <li class="todo-item" :class="{ 'todo-item--completed': todo.completed }">
    <input
      type="checkbox"
      :checked="todo.completed"
      class="todo-item__checkbox"
      @change="emit('toggle', todo.id)"
    />

    <div class="todo-item__input-wrapper">
      <BaseInput :model-value="todo.text" placeholder="Текст задачи" @change="onTextChange" />
    </div>

    <BaseButton variant="danger" @click="emit('remove', todo.id)"> x </BaseButton>
  </li>
</template>

<style lang="scss" scoped>
  .todo-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px;
    background: #fdfdfd;
    border: 1px solid #eee;
    border-radius: 12px;

    &__checkbox {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }
    &__input-wrapper {
      flex: 1;
    }
  }
</style>
