import { CATEGORIES, REGIONS } from '@fde/shared';
import type { TSearchRequest, TSupplier } from '@fde/shared';
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { searchSuppliers } from '../api/index.ts';

const NOTES_KEY = 'supplier-notes';
const QUERY_KEY = 'supplier-last-search';

export type TViewMode = 'cards' | 'table';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** The single Pinia store used by both screens. */
export const useSuppliersStore = defineStore('suppliers', () => {
  const suppliers = ref<TSupplier[]>([]);
  const category = ref<(typeof CATEGORIES)[number]>(CATEGORIES[0]);
  const region = ref<(typeof REGIONS)[number]>(REGIONS[0]);
  const filters = ref({ hasCertificates: false, deliveryOnly: false });
  const viewMode = ref<TViewMode>('cards');
  const selectedIds = ref<string[]>([]);
  const notes = ref<Record<string, string>>(
    readJson<Record<string, string>>(NOTES_KEY, {}),
  );
  const loading = ref(false);
  const error = ref<string | null>(null);

  const selectedSuppliers = computed(() =>
    suppliers.value.filter((item) => selectedIds.value.includes(item.id)),
  );

  async function search(payload: TSearchRequest): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      const data = await searchSuppliers(payload);
      suppliers.value = data.suppliers;
      selectedIds.value = [];
      category.value = payload.category;
      region.value = payload.region;
      filters.value = {
        hasCertificates: payload.filters.hasCertificates ?? false,
        deliveryOnly: payload.filters.deliveryOnly ?? false,
      };
      localStorage.setItem(QUERY_KEY, JSON.stringify(payload));
    } catch (cause) {
      suppliers.value = [];
      error.value = cause instanceof Error ? cause.message : 'Не удалось выполнить поиск';
    } finally {
      loading.value = false;
    }
  }

  /** Re-run the last query after a page reload so saved notes are visible again. */
  async function restoreLastSearch(): Promise<void> {
    const query = readJson<TSearchRequest | null>(QUERY_KEY, null);
    if (query && query.category && query.region) await search(query);
  }

  function toggleSelect(id: string, checked?: boolean): void {
    const shouldSelect = checked ?? !selectedIds.value.includes(id);
    if (shouldSelect && !selectedIds.value.includes(id)) selectedIds.value = [...selectedIds.value, id];
    if (!shouldSelect) selectedIds.value = selectedIds.value.filter((value) => value !== id);
  }

  function setViewMode(mode: TViewMode): void {
    viewMode.value = mode;
  }

  function saveNote(id: string, text: string): void {
    const next = { ...notes.value };
    if (text.trim()) next[id] = text;
    else delete next[id];
    notes.value = next;
    localStorage.setItem(NOTES_KEY, JSON.stringify(next));
  }

  function reloadNotes(): void {
    notes.value = readJson<Record<string, string>>(NOTES_KEY, {});
  }

  return {
    suppliers,
    category,
    region,
    filters,
    viewMode,
    selectedIds,
    notes,
    loading,
    error,
    selectedSuppliers,
    search,
    restoreLastSearch,
    toggleSelect,
    setViewMode,
    saveNote,
    reloadNotes,
  };
});
