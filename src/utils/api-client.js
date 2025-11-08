// API client for server-side and client-side data fetching

const getApiBase = () => {
  if (typeof window !== 'undefined') {
    return ''; // Client-side: use relative URLs
  }
  // Server-side: use absolute URL
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
};

async function fetchAPI(endpoint, options) {
  const apiBase = getApiBase();
  const url = `${apiBase}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options && options.headers ? options.headers : {}),
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `API error: ${response.status}`);
  }

  return response.json();
}

export async function getConfig(vertical) {
  return fetchAPI(`/api/config?vertical=${vertical}`);
}

export async function getAvailability(params) {
  const query = new URLSearchParams();
  if (params.serviceId) query.set('serviceId', params.serviceId);
  if (params.providerId) query.set('providerId', params.providerId);
  if (params.start) query.set('start', params.start);
  if (params.end) query.set('end', params.end);
  return fetchAPI(`/api/availability?${query.toString()}`);
}

export async function getSessions(params) {
  const query = new URLSearchParams();
  if (params.classId) query.set('classId', params.classId);
  if (params.start) query.set('start', params.start);
  if (params.end) query.set('end', params.end);
  return fetchAPI(`/api/sessions?${query.toString()}`);
}

export async function getInventory(params) {
  const query = new URLSearchParams();
  if (params.itemId) query.set('itemId', params.itemId);
  if (params.startDate) query.set('startDate', params.startDate);
  if (params.endDate) query.set('endDate', params.endDate);
  return fetchAPI(`/api/inventory?${query.toString()}`);
}

export async function submitBooking(payload) {
  return fetchAPI('/api/book', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

