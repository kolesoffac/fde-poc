<script setup lang="ts">
import { RouterView } from 'vue-router';
</script>

<template>
  <a-config-provider>
    <div class="app-shell">
      <header class="app-header">
        <router-link to="/" class="app-brand">Поиск поставщиков продуктов питания</router-link>
        <span class="app-header__note">PoC · данные захардкожены, внешних вызовов нет</span>
      </header>
      <main class="app-main">
        <RouterView />
      </main>
    </div>
  </a-config-provider>
</template>

<style scoped>
.app-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  background: #001529;
}

.app-brand {
  color: #fff;
  font-size: 1.1rem;
  font-weight: 600;
  text-decoration: none;
}

.app-header__note {
  color: rgba(255, 255, 255, 0.65);
  font-size: 0.8rem;
}

@media (max-width: 560px) {
  .app-header__note {
    display: none;
  }
}

.app-main {
  margin: 0 auto;
  max-width: 1200px;
  padding: 1.5rem;
}
</style>
