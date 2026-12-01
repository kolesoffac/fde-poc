<script setup lang="ts">
import type { TSupplier } from '@fde/shared';

const props = defineProps<{
  open: boolean;
  suppliers: TSupplier[];
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
}>();
</script>

<template>
  <a-modal
    :open="props.open"
    title="Сравнение поставщиков"
    width="900"
    @cancel="emit('update:open', false)"
  >
    <template #footer>
      <a-button type="primary" @click="emit('update:open', false)">Закрыть</a-button>
    </template>

    <div class="compare-grid">
      <section v-for="supplier in props.suppliers" :key="supplier.id" class="compare-column">
        <h3>{{ supplier.name }}</h3>
        <p><b>Оценка:</b> {{ supplier.score }}</p>
        <p><b>Обоснование:</b> {{ supplier.scoreReason }}</p>
        <p><b>Категория / регион:</b> {{ supplier.category }} / {{ supplier.region }}</p>
        <p><b>Сайт:</b> {{ supplier.website || '—' }}</p>
        <p><b>Телефон:</b> <a v-if="supplier.phone" :href="`tel:${supplier.phone}`">{{ supplier.phone }}</a><span v-else>—</span></p>
        <p><b>Email:</b> <a v-if="supplier.email" :href="`mailto:${supplier.email}`">{{ supplier.email }}</a><span v-else>—</span></p>
        <p><b>Мин. заказ:</b> {{ supplier.minOrder || '—' }}</p>
        <p><b>Цена:</b> {{ supplier.priceRange || '—' }}</p>
        <p><b>Сертификаты:</b> {{ supplier.certificates || '—' }}</p>
        <p><b>Доставка:</b> {{ supplier.delivery || '—' }}</p>
        <p><b>Источник:</b> <a :href="supplier.sourceUrl" target="_blank" rel="noopener noreferrer">{{ supplier.sourceUrl }}</a></p>
      </section>
    </div>
  </a-modal>
</template>

<style scoped>
.compare-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

.compare-column {
  padding: 0.75rem;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
}

.compare-column h3 {
  margin: 0 0 0.5rem;
  font-size: 1rem;
}

.compare-column p {
  margin: 0.3rem 0;
  font-size: 0.82rem;
  overflow-wrap: anywhere;
}
</style>
