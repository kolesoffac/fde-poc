<script setup lang="ts">
import type { TSupplier } from '@fde/shared';

const props = defineProps<{
  supplier: TSupplier;
  rank: number;
  note: string;
  selected: boolean;
}>();

const emit = defineEmits<{
  toggle: [value: boolean];
  note: [];
}>();

function onToggle(event: { target: { checked: boolean } }): void {
  emit('toggle', event.target.checked);
}
</script>

<template>
  <div class="supplier-card-wrap" :class="{ 'supplier-card-wrap--top': props.rank <= 3 }">
    <a-card class="supplier-card" size="small">
      <template #title>
        <div class="card-title">
          <a-checkbox :checked="props.selected" @change="onToggle" />
          <span>{{ props.supplier.name }}</span>
        </div>
      </template>
      <template #extra>
        <a-tag v-if="props.rank <= 3" color="gold">Рекомендуем</a-tag>
        <a-tag color="blue">{{ props.supplier.score }}</a-tag>
      </template>

      <div class="card-section">
        <h4 class="card-section__title">Контакты</h4>
        <div class="field-row">
          <span class="field-label">Сайт:</span>
          <span class="field-value">
            <a v-if="props.supplier.website" :href="props.supplier.website" target="_blank" rel="noopener noreferrer">{{ props.supplier.website }}</a>
            <span v-else>—</span>
          </span>
        </div>
        <div class="field-row">
          <span class="field-label">Телефон:</span>
          <span class="field-value">
            <a v-if="props.supplier.phone" :href="`tel:${props.supplier.phone}`">{{ props.supplier.phone }}</a>
            <span v-else>—</span>
          </span>
        </div>
        <div class="field-row">
          <span class="field-label">Email:</span>
          <span class="field-value">
            <a v-if="props.supplier.email" :href="`mailto:${props.supplier.email}`">{{ props.supplier.email }}</a>
            <span v-else>—</span>
          </span>
        </div>
        <div class="field-row">
          <span class="field-label">Telegram:</span>
          <span class="field-value">{{ props.supplier.telegram || '—' }}</span>
        </div>
        <div class="field-row">
          <span class="field-label">Регион / город:</span>
          <span class="field-value">{{ props.supplier.region }} / {{ props.supplier.city }}</span>
        </div>
      </div>

      <div class="card-section">
        <h4 class="card-section__title">Условия</h4>
        <div class="field-row">
          <span class="field-label">Категория:</span>
          <span class="field-value">{{ props.supplier.category }}</span>
        </div>
        <div class="field-row">
          <span class="field-label">Мин. заказ:</span>
          <span class="field-value">{{ props.supplier.minOrder || '—' }}</span>
        </div>
        <div class="field-row">
          <span class="field-label">Цена:</span>
          <span class="field-value">{{ props.supplier.priceRange || '—' }}</span>
        </div>
        <div class="field-row">
          <span class="field-label">Сертификаты:</span>
          <span class="field-value">{{ props.supplier.certificates || '—' }}</span>
        </div>
        <div class="field-row">
          <span class="field-label">Доставка:</span>
          <span class="field-value">{{ props.supplier.delivery || '—' }}</span>
        </div>
      </div>

      <div class="card-section card-section--source">
        <h4 class="card-section__title">Источник</h4>
        <div class="field-row">
          <span class="field-label">Ссылка:</span>
          <span class="field-value">
            <a :href="props.supplier.sourceUrl" target="_blank" rel="noopener noreferrer">{{ props.supplier.sourceUrl }}</a>
          </span>
        </div>
      </div>

      <div v-if="props.note" class="field-row card-note">
        <span class="field-label">Заметка:</span>
        <span class="field-value">{{ props.note }}</span>
      </div>

      <a-tag color="green" class="reason">{{ props.supplier.scoreReason }}</a-tag>
      <a-button block class="note-button" @click="emit('note')">
        {{ props.note ? 'Изменить заметку' : 'Добавить заметку' }}
      </a-button>
    </a-card>
  </div>
</template>

<style scoped>
.supplier-card-wrap {
  min-width: 0;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.supplier-card-wrap:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}

.supplier-card-wrap--top :deep(.ant-card) {
  border-color: #ffd591;
  background: linear-gradient(180deg, #fffdf7 0%, #fff 40%);
}

.supplier-card :deep(.ant-card-body) {
  padding: 12px 16px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.card-section {
  padding: 0.5rem 0;
  border-top: 1px solid #f0f0f0;
}

.card-section--source {
  border-bottom: 1px solid #f0f0f0;
}

.card-section__title {
  margin: 0 0 0.3rem;
  color: var(--ant-color-text-secondary, #8c8c8c);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.field-row {
  display: flex;
  align-items: baseline;
  column-gap: 8px;
  margin: 0.22rem 0;
  font-size: 0.85rem;
  line-height: 1.45;
}

.field-label {
  flex: 0 0 auto;
  color: var(--ant-color-text-secondary, #8c8c8c);
  font-weight: 500;
}

.field-value {
  min-width: 0;
  color: var(--ant-color-text, #262626);
  overflow-wrap: anywhere;
}

.field-value a {
  transition: color 0.15s ease;
}

.field-value a:hover,
.field-value a:focus-visible {
  color: #0958d9;
}

.card-note {
  margin-top: 0.6rem;
  color: #874d00;
}

.reason {
  display: block;
  margin: 0.75rem 0;
  white-space: normal;
}

.note-button {
  margin-top: 0.25rem;
}
</style>
