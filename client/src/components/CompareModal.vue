<script setup lang="ts">
import type { TSupplier } from '@fde/shared';

const props = defineProps<{
  open: boolean;
  suppliers: TSupplier[];
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
}>();

interface CompareRow {
  label: string;
  value: (supplier: TSupplier) => string;
  href?: (supplier: TSupplier) => string;
}

const rows: CompareRow[] = [
  { label: 'Оценка', value: (s) => String(s.score) },
  { label: 'Обоснование', value: (s) => s.scoreReason ?? '' },
  { label: 'Категория / регион', value: (s) => `${s.category} / ${s.region}` },
  { label: 'Сайт', value: (s) => s.website ?? '', href: (s) => s.website ?? '' },
  { label: 'Телефон', value: (s) => s.phone ?? '', href: (s) => `tel:${s.phone ?? ''}` },
  { label: 'Email', value: (s) => s.email ?? '', href: (s) => `mailto:${s.email ?? ''}` },
  { label: 'Telegram', value: (s) => s.telegram ?? '' },
  { label: 'Мин. заказ', value: (s) => s.minOrder ?? '' },
  { label: 'Цена', value: (s) => s.priceRange ?? '' },
  { label: 'Сертификаты', value: (s) => s.certificates ?? '' },
  { label: 'Доставка', value: (s) => s.delivery ?? '' },
  { label: 'Источник', value: (s) => s.sourceUrl, href: (s) => s.sourceUrl },
];

function distinctCount(values: string[]): number {
  return new Set(values.map((value) => value.trim().toLowerCase())).size;
}
</script>

<template>
  <a-modal
    :open="props.open"
    title="Сравнение поставщиков"
    width="980"
    @cancel="emit('update:open', false)"
  >
    <template #footer>
      <a-button type="primary" @click="emit('update:open', false)">Закрыть</a-button>
    </template>

    <div class="compare-scroll">
      <table
        class="compare-table"
        :style="{ minWidth: `${Math.max(620, 220 + props.suppliers.length * 240)}px` }"
      >
        <thead>
          <tr>
            <th class="compare-table__label">Поле</th>
            <th v-for="supplier in props.suppliers" :key="supplier.id" class="compare-table__name">
              {{ supplier.name }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.label">
            <th class="compare-table__label">{{ row.label }}</th>
            <td
              v-for="supplier in props.suppliers"
              :key="supplier.id"
              class="compare-table__value"
              :class="{
                'compare-table__value--different':
                  distinctCount(props.suppliers.map(row.value)) > 1,
              }"
            >
              <a
                v-if="row.href && row.value(supplier)"
                :href="row.href(supplier)"
                :target="row.href(supplier).startsWith('http') ? '_blank' : undefined"
                rel="noopener noreferrer"
              >
                {{ row.value(supplier) }}
              </a>
              <template v-else>{{ row.value(supplier) || '—' }}</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </a-modal>
</template>

<style scoped>
.compare-scroll {
  max-width: 100%;
  overflow-x: auto;
}

.compare-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 0.82rem;
}

.compare-table th,
.compare-table td {
  padding: 0.45rem 0.6rem;
  border: 1px solid #f0f0f0;
  text-align: left;
  vertical-align: top;
  overflow-wrap: anywhere;
}

.compare-table__label {
  width: 200px;
  color: var(--ant-color-text-secondary, #8c8c8c);
  font-weight: 600;
  background: #fafafa;
}

.compare-table__name {
  color: var(--ant-color-text, #262626);
  font-weight: 600;
  background: #f5f7fa;
}

.compare-table__value--different {
  background: #fffbe6;
}

.compare-table a {
  transition: color 0.15s ease;
}

.compare-table a:hover,
.compare-table a:focus-visible {
  color: #0958d9;
}
</style>
