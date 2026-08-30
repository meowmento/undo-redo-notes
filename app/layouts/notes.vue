<template>
  <div class="container">
    <main class="content">
      <slot />
    </main>
    <footer class="footer">@meowmento</footer>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped lang="scss">
  .container {
    width: 100%;
    min-height: 100vh;
    max-width: 900px;
    margin: 0 auto;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
  }

  .content {
    flex: 1 0 auto;
  }

  .footer {
    flex-shrink: 0;
    margin-top: auto;
    padding-top: 24px;
    text-align: center;
    color: #000;
    font-weight: 500;
    font-size: 14px;
  }
</style>
