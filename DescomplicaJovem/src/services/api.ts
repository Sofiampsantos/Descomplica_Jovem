// Endereço base da API do backend.
// Podes definir EXPO_PUBLIC_API_URL num ficheiro DescomplicaJovem/.env
// (ex.: EXPO_PUBLIC_API_URL=http://10.32.81.63:3000 para testar no telemóvel).
const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

interface ErrorResponse {
  error?: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      `Não foi possível ligar ao servidor (${API_URL}). Confirma se o backend está a correr.`
    );
  }

  const data = (await response.json().catch(() => ({}))) as T & ErrorResponse;

  if (!response.ok) {
    throw new Error(data.error ?? 'Ocorreu um erro inesperado. Tenta novamente.');
  }

  return data;
}

export function registerRequest(payload: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}) {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginRequest(payload: { email: string; password: string }) {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getMeRequest(token: string) {
  return request<{ user: User }>('/auth/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
