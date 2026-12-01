import type { TSearchRequest, TSearchResponse, TSupplier } from '@fde/shared';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    let message = `Ошибка запроса: ${response.status}`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // Тело ответа не JSON — оставляем статус как есть.
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

export function searchSuppliers(payload: TSearchRequest): Promise<TSearchResponse> {
  return request<TSearchResponse>('/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function fetchSuppliers(params: {
  category?: string;
  region?: string;
  minScore?: number;
} = {}): Promise<{ suppliers: TSupplier[] }> {
  const query = new URLSearchParams();
  if (params.category) query.set('category', params.category);
  if (params.region) query.set('region', params.region);
  if (params.minScore !== undefined) query.set('minScore', String(params.minScore));
  const suffix = query.toString();
  return request(`/api/suppliers${suffix ? `?${suffix}` : ''}`);
}

export function fetchSupplierById(id: string): Promise<TSupplier> {
  return request<TSupplier>(`/api/suppliers/${encodeURIComponent(id)}`);
}
