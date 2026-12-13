export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  errors?: any;
}

export async function apiClient<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('farmmis_token');

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const url = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data: ApiResponse<T> = await res.json();

    if (!res.ok) {
      if (res.status === 401) {
        // Clear invalid token if expired/invalid
        if (window.location.pathname !== '/login') {
          localStorage.removeItem('farmmis_token');
          localStorage.removeItem('farmmis_user');
          window.dispatchEvent(new Event('auth_change'));
        }
      }
      throw new Error(data.message || 'Request failed');
    }

    return data;
  } catch (err: any) {
    console.error(`API Error on ${url}:`, err);
    throw err;
  }
}
