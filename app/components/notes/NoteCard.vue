<script setup lang="ts">
  import type { Note } from '~/types/note';
  import BaseButton from '../ui/BaseButton.vue';

  const props = defineProps<{
    note: Note;
  }>();

  const emit = defineEmits<{
    (e: 'edit', id: string): void;
    (e: 'delete', id: string): void;
  }>();

  const PREVIEW_LIMIT = 3;
  const visibleTodos = computed(() => props.note.todos.slice(0, PREVIEW_LIMIT));
  const remainingCount = computed(() => props.note.todos.length - PREVIEW_LIMIT);
</script>

<template>
  <div class="note-card">
    <header class="note-card__header">
      <h3 class="note-card__title">{{ note.title || 'Без названия' }}</h3>
    </header>

    <ul class="note-card__todo-list">
      <li
        v-for="todo in visibleTodos"
        :key="todo.id"
        class="note-card__todo-item"
        :class="{ 'note-card__todo-item--completed': todo.completed }"
      >
        <span>&#8226;</span>
        <span class="note-card__todo-text">{{ todo.text }}</span>
      </li>
    </ul>

    <p v-if="remainingCount > 0" class="note-card__remaining">и еще {{ remainingCount }}</p>

    <footer class="note-card__actions">
      <BaseButton variant="secondary" @click="emit('edit', note.id)"> Редактировать </BaseButton>

      <BaseButton variant="danger" @click="emit('delete', note.id)"> Удалить </BaseButton>
    </footer>
  </div>
</template>

<style lang="scss" scoped>
  .note-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 16px;
    background: #ffffff;
    border-radius: 8px;

    &__header {
      margin-bottom: 12px;
    }

    &__title {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 600;
    }

    &__todo-list {
      flex: 1;
      padding: 0;
      margin: 0 0 8px;
      list-style: none;
    }

    &__todo-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9rem;
      &--completed {
        .note-card__todo-text {
          color: grey;
          text-decoration: line-through;
        }
      }
    }

    &__todo-text {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    &__remaining {
      color: grey;
      font-size: 0.8rem;
      font-style: italic;
    }

    &__actions {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      margin-top: 12px;
    }
  }
</style>
