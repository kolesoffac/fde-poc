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

    <div class="card-facts">
      <p><b>Категория:</b> {{ props.supplier.category }}</p>
      <p><b>Регион / город:</b> {{ props.supplier.region }} / {{ props.supplier.city }}</p>
      <p><b>Сайт:</b> <a v-if="props.supplier.website" :href="props.supplier.website" target="_blank" rel="noopener noreferrer">{{ props.supplier.website }}</a><span v-else>—</span></p>
      <p><b>Телефон:</b> <a v-if="props.supplier.phone" :href="`tel:${props.supplier.phone}`">{{ props.supplier.phone }}</a><span v-else>—</span></p>
      <p><b>Email:</b> <a v-if="props.supplier.email" :href="`mailto:${props.supplier.email}`">{{ props.supplier.email }}</a><span v-else>—</span></p>
      <p><b>Telegram:</b> {{ props.supplier.telegram || '—' }}</p>
      <p><b>Мин. заказ:</b> {{ props.supplier.minOrder || '—' }}</p>
      <p><b>Цена:</b> {{ props.supplier.priceRange || '—' }}</p>
      <p><b>Сертификаты:</b> {{ props.supplier.certificates || '—' }}</p>
      <p><b>Доставка:</b> {{ props.supplier.delivery || '—' }}</p>
      <p>
        <b>Источник:</b>
        <a :href="props.supplier.sourceUrl" target="_blank" rel="noopener noreferrer">{{ props.supplier.sourceUrl }}</a>
      </p>
      <p v-if="props.note" class="card-note"><b>Заметка:</b> {{ props.note }}</p>
    </div>

    <a-tag color="green" class="reason">{{ props.supplier.scoreReason }}</a-tag>
    <a-button block class="note-button" @click="emit('note')">
      {{ props.note ? 'Изменить заметку' : 'Добавить заметку' }}
    </a-button>
  </a-card>
</template>

<style scoped>
.card-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.card-facts p {
  margin: 0.25rem 0;
  font-size: 0.85rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.card-note {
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
