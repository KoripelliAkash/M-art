const BASE_URL = process.env.REACT_APP_BACKEND_URL;

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Request failed');
  }

  return response.json();
}

export async function authenticatedRequest(endpoint, options = {}) {
  const { user } = await supabase.auth.getUser();
  const token = user ? await supabase.auth.getSession() : null;

  return request(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: token ? `Bearer ${token}` : '',
    },
  });
}

export default request;