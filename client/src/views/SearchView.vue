<script setup lang="ts">
import { CATEGORIES, REGIONS } from '@fde/shared';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useSuppliersStore } from '../stores/suppliers.ts';

const router = useRouter();
const store = useSuppliersStore();
const { category, region, filters, loading, error } = storeToRefs(store);

const categoryOptions: { label: string; value: string }[] = CATEGORIES.map((value) => ({
  label: value,
  value,
}));
const regionOptions: { label: string; value: string }[] = REGIONS.map((value) => ({
  label: value,
  value,
}));

async function onSearch(): Promise<void> {
  await store.search({
    category: category.value,
    region: region.value,
    filters: { ...filters.value },
  });
  if (!error.value) await router.push('/results');
}
</script>

<template>
  <section class="search-page">
    <div class="search-card">
      <h1>Поиск поставщиков</h1>
      <p class="search-card__hint">
        Выберите категорию и регион — покажем структурированные карточки с оценкой и рекомендациями.
      </p>

      <div class="field">
        <label for="category-select">Категория</label>
        <a-select id="category-select" v-model:value="category" :options="categoryOptions" class="field-control" />
      </div>

      <div class="field">
        <label for="region-select">Регион</label>
        <a-select id="region-select" v-model:value="region" :options="regionOptions" class="field-control" />
      </div>

      <div class="field field--checks">
        <a-checkbox v-model:checked="filters.hasCertificates">Только с сертификатами</a-checkbox>
        <a-checkbox v-model:checked="filters.deliveryOnly">Только с доставкой</a-checkbox>
      </div>

      <a-alert v-if="error" type="error" :message="error" class="field" />
      <a-button type="primary" :loading="loading" @click="onSearch">Найти</a-button>
    </div>
  </section>
</template>

<style scoped>
.search-card {
  max-width: 620px;
  margin: 2rem auto;
  padding: 2rem;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

h1 {
  margin: 0 0 0.5rem;
  font-size: 1.6rem;
}

.search-card__hint {
  margin: 0 0 1.5rem;
  color: #595959;
}

.field {
  margin-bottom: 1rem;
}

.field label {
  display: block;
  margin-bottom: 0.35rem;
  font-weight: 500;
}

.field-control {
  width: 100%;
}

/* Подпись чекбокса всегда на одной строке со своим box. */
.field--checks {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  column-gap: 1.25rem;
  row-gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.field--checks :deep(.ant-checkbox-wrapper) {
  display: inline-flex;
  align-items: center;
  margin-inline-end: 0;
  white-space: nowrap;
}

.field--checks :deep(.ant-checkbox + span) {
  padding-inline-end: 0;
  white-space: nowrap;
}

@media (max-width: 560px) {
  .search-card {
    margin: 1rem auto;
    padding: 1.25rem;
  }

  .field--checks {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
