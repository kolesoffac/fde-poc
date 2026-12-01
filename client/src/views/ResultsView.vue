<script setup lang="ts">
import type { TSupplier } from '@fde/shared';
import { storeToRefs } from 'pinia';
import type { TableColumnsType } from 'antdv-next';
import { onMounted, ref } from 'vue';
import CompareModal from '../components/CompareModal.vue';
import SupplierCard from '../components/SupplierCard.vue';
import { useSuppliersStore } from '../stores/suppliers.ts';
import type { TViewMode } from '../stores/suppliers.ts';

const store = useSuppliersStore();
const {
  suppliers,
  viewMode,
  selectedIds,
  selectedSuppliers,
  notes,
  loading,
  error,
} = storeToRefs(store);

const compareOpen = ref(false);
const noteOpen = ref(false);
const noteTarget = ref<TSupplier | null>(null);
const noteDraft = ref('');

const viewOptions = [
  { label: 'Карточки', value: 'cards' as TViewMode },
  { label: 'Таблица', value: 'table' as TViewMode },
];

const columns: TableColumnsType<TSupplier> = [
  { key: 'select', title: '', width: 52 },
  { key: 'name', title: 'Поставщик', dataIndex: 'name' },
  { key: 'category', title: 'Категория', dataIndex: 'category' },
  { key: 'region', title: 'Регион', dataIndex: 'region' },
  {
    key: 'score',
    title: 'Оценка',
    dataIndex: 'score',
    width: 96,
    sorter: (a, b) => b.score - a.score,
    defaultSortOrder: 'descend',
  },
  { key: 'contacts', title: 'Контакты' },
  { key: 'note', title: 'Заметка' },
];

function toggleSelect(id: string, checked: boolean): void {
  store.toggleSelect(id, checked);
}

function openNote(supplier: TSupplier): void {
  noteTarget.value = supplier;
  noteDraft.value = notes.value[supplier.id] ?? '';
  noteOpen.value = true;
}

function saveNote(): void {
  if (noteTarget.value) store.saveNote(noteTarget.value.id, noteDraft.value);
  noteOpen.value = false;
}

onMounted(() => {
  void store.restoreLastSearch();
});
</script>

<template>
  <section class="results-page">
    <div class="results-head">
      <div>
        <h1>Результаты поиска</h1>
        <p class="results-head__meta">
          Найдено {{ suppliers.length }} · {{ store.category }} · {{ store.region }}
        </p>
      </div>
      <div class="results-head__actions">
        <a-segmented v-model:value="viewMode" :options="viewOptions" />
        <a-button
          type="primary"
          :disabled="selectedSuppliers.length < 2"
          @click="compareOpen = true"
        >
          Сравнить ({{ selectedSuppliers.length }})
        </a-button>
        <router-link to="/"><a-button>Изменить запрос</a-button></router-link>
      </div>
    </div>

    <a-alert v-if="error" type="error" :message="error" class="results-alert" />

    <a-spin :spinning="loading">
      <div v-if="viewMode === 'cards'" class="card-grid">
        <SupplierCard
          v-for="(supplier, index) in suppliers"
          :key="supplier.id"
          :supplier="supplier"
          :rank="index + 1"
          :note="notes[supplier.id] ?? ''"
          :selected="selectedIds.includes(supplier.id)"
          @toggle="toggleSelect(supplier.id, $event)"
          @note="openNote(supplier)"
        />
      </div>

      <a-table
        v-else
        :columns="columns"
        :data-source="suppliers"
        :pagination="false"
        row-key="id"
        size="middle"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'select'">
            <a-checkbox
              :checked="selectedIds.includes(record.id)"
              @change="(event) => toggleSelect(record.id, event.target.checked)"
            />
          </template>
          <template v-else-if="column.key === 'contacts'">
            <div class="table-contacts">
              <a v-if="record.phone" :href="`tel:${record.phone}`">{{ record.phone }}</a>
              <a v-if="record.email" :href="`mailto:${record.email}`">{{ record.email }}</a>
              <a v-if="record.sourceUrl" :href="record.sourceUrl" target="_blank" rel="noopener noreferrer">
                Источник
              </a>
            </div>
          </template>
          <template v-else-if="column.key === 'note'">
            <a-button size="small" @click="openNote(record)">
              {{ notes[record.id] ? 'Изменить' : 'Добавить заметку' }}
            </a-button>
          </template>
        </template>
      </a-table>
      <a-empty v-if="!loading && suppliers.length === 0" description="Ничего не найдено" />
    </a-spin>

    <CompareModal v-model:open="compareOpen" :suppliers="selectedSuppliers" />

    <a-modal
      v-model:open="noteOpen"
      :title="noteTarget ? `Заметка: ${noteTarget.name}` : 'Заметка'"
      ok-text="Сохранить"
      cancel-text="Отмена"
      @ok="saveNote"
    >
      <a-textarea
        v-model:value="noteDraft"
        :rows="4"
        placeholder="Например: позвонить и уточнить сроки отгрузки"
      />
      <p class="note-hint">Заметка хранится только в этом браузере (localStorage).</p>
    </a-modal>
  </section>
</template>

<style scoped>
.results-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

h1 {
  margin: 0 0 0.25rem;
  font-size: 1.5rem;
}

.results-head__meta {
  margin: 0;
  color: #595959;
}

.results-head__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.results-alert {
  margin-bottom: 1rem;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1rem;
}

.table-contacts {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.note-hint {
  margin: 0.5rem 0 0;
  color: #8c8c8c;
  font-size: 0.8rem;
}
</style>
