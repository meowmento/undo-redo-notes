<script setup lang="ts">
  import EditorTodoItem from '~/components/notes/EditorTodoItem.vue';
  import BaseButton from '~/components/ui/BaseButton.vue';
  import BaseInput from '~/components/ui/BaseInput.vue';
  import type { Note, TodoItem as TodoItemType } from '~/types/note';

  const emits = defineEmits<{
    (e: 'set-title', value: string): void;
    (e: 'toggle-todo', id: string): void;
    (e: 'remove-todo', id: string): void;
    (e: 'edit-todo-text', id: string, newText: string): void;
    (e: 'add-todo', todo: TodoItemType, index: number): void;
  }>();

  const props = defineProps<{
    note: Note;
  }>();

  const { note } = toRefs(props);

  const newTodoTextModel = ref<string>('');

  const addTodoHandler = () => {
    const text = newTodoTextModel.value.trim();
    if (!text) return;
    const newTodo: TodoItemType = {
      id: crypto.randomUUID(),
      text,
      completed: false,
    };
    emits('add-todo', newTodo, note.value.todos.length);
    newTodoTextModel.value = '';
  };
</script>

<template>
  <form class="editor-form">
    <div class="editor-form__title">
      <label for="note-title" class="editor-form__label"> Заголовок заметки </label>

      <BaseInput
        :model-value="note.title"
        placeholder="Введите заголовок заметки..."
        @change="newValue => emits('set-title', newValue)"
      />
    </div>

    <div class="editor-form__todos">
      <p class="editor-form__todos-title">Список задач</p>

      <div class="editor-form__todos-container">
        <template v-if="note.todos.length > 0">
          <ul class="editor-form__todo-list">
            <template v-for="todo in note.todos" :key="todo.id">
              <EditorTodoItem
                :todo="todo"
                @toggle="id => emits('toggle-todo', id)"
                @commit-text="(id, newText) => emits('edit-todo-text', id, newText)"
                @remove="id => emits('remove-todo', id)"
              />
            </template>
          </ul>
        </template>
        <template v-else>
          <p v-if="note.todos.length === 0" class="editor-form__empty-todos">Список задач пуст.</p>
        </template>

        <div class="editor-form__add-todo">
          <BaseInput
            v-model="newTodoTextModel"
            placeholder="Введите текст задачи..."
            @keyup.enter="addTodoHandler"
          />

          <BaseButton variant="primary" @click="addTodoHandler"> Добавить </BaseButton>
        </div>
      </div>
    </div>
  </form>
</template>

<style lang="scss" scoped>
  .editor-form {
    display: flex;
    flex-direction: column;
    gap: 6px;

    &__title,
    &__todos {
      padding: 20px;
      background: #ffffff;
      border-radius: 8px;
    }

    &__label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
    }

    &__todos-title {
      margin: 0 0 10px;
      font-weight: 700;
    }

    &__todos-container {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    &__todo-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 0;
      margin: 0;
      list-style: none;
    }

    &__add-todo {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    &__empty-todos {
      padding: 8px 0;
      font-size: 0.9rem;
      color: grey;
      text-align: center;
      font-style: italic;
    }
  }
</style>
