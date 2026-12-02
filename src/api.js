async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }

  if (!res.ok) {
    const message = data?.error || `HTTP ${res.status}: Permintaan gagal diproses.`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  getHealth: () => request('/api/health'),
  getPortfolio: () => request('/api/portfolio'),
  updateProfile: (payload) =>
    request('/api/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  getCategories: () => request('/api/categories'),
  getProducts: () => request('/api/products'),
  createProduct: (payload) =>
    request('/api/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/api/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),
  recordSale: (payload) =>
    request('/api/sales', { method: 'POST', body: JSON.stringify(payload) }),
  simulateFuzzy: (payload) =>
    request('/api/analytics/simulate', { method: 'POST', body: JSON.stringify(payload) }),
  getRestockOrders: () => request('/api/restock-orders'),
  createRestockOrder: (payload) =>
    request('/api/restock-orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateRestockOrderStatus: (id, status) =>
    request(`/api/restock-orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getKpKit: () => request('/api/kp-kit'),
  updatePartner: (id, payload) =>
    request(`/api/kp-kit/partners/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  toggleChecklistItem: (id, completed) =>
    request(`/api/kp-kit/checklist/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }),
  saveKrsPlan: (payload) =>
    request('/api/kp-kit/krs-plan', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getQaStatus: () => request('/api/qa/status'),
  runTests: () => request('/api/qa/run-tests', { method: 'POST' }),
};
