import { ApiError, api } from "./api";
import type { User } from "./store";

interface ApiUserOut {
  id: number;
  email: string;
  name: string;
  plan: "free" | "premium";
  role: "user" | "admin";
  is_active: boolean;
  created_at: string;
}

interface ApiTokenOut {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: ApiUserOut;
}

interface AuthResult {
  user: User;
  token: string;
}

function mapUser(api: ApiUserOut): User {
  return {
    id: String(api.id),
    name: api.name,
    email: api.email,
    plan: api.plan,
    role: api.role,
  };
}

function unwrap(response: ApiTokenOut): AuthResult {
  return {
    user: mapUser(response.user),
    token: response.access_token,
  };
}

function humanError(err: unknown, fallback: string): Error {
  if (err instanceof ApiError) {
    return new Error(err.message || fallback);
  }
  if (err instanceof TypeError) {
    return new Error(
      "Sunucuya bağlanılamadı. API çalışıyor mu? (docker compose up --build)"
    );
  }
  if (err instanceof Error) return err;
  return new Error(fallback);
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<AuthResult> {
  try {
    const response = await api.post<ApiTokenOut>("/auth/login", {
      email: email.trim().toLowerCase(),
      password,
    });
    return unwrap(response);
  } catch (err) {
    throw humanError(err, "Giriş başarısız oldu.");
  }
}

export async function registerWithEmail(params: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  try {
    const response = await api.post<ApiTokenOut>("/auth/register", {
      name: params.name.trim(),
      email: params.email.trim().toLowerCase(),
      password: params.password,
    });
    return unwrap(response);
  } catch (err) {
    throw humanError(err, "Kayıt başarısız oldu.");
  }
}

export async function fetchCurrentUser(token: string): Promise<User> {
  try {
    const response = await api.get<ApiUserOut>("/auth/me", { token });
    return mapUser(response);
  } catch (err) {
    throw humanError(err, "Profil alınamadı.");
  }
}

export async function upgradeToPremium(token: string): Promise<User> {
  try {
    const response = await api.post<ApiUserOut>("/auth/upgrade", undefined, {
      token,
    });
    return mapUser(response);
  } catch (err) {
    throw humanError(err, "Premium'a yükseltme başarısız oldu.");
  }
}

export async function downgradeToFree(token: string): Promise<User> {
  try {
    const response = await api.post<ApiUserOut>("/auth/downgrade", undefined, {
      token,
    });
    return mapUser(response);
  } catch (err) {
    throw humanError(err, "Free plana indirme başarısız oldu.");
  }
}

export const DEMO_CREDENTIALS = [
  { label: "Premium ebeveyn", email: "deniz@example.com", password: "demo1234" },
  { label: "Premium 2. ebeveyn", email: "mehmet@example.com", password: "demo1234" },
  { label: "Free kullanıcı", email: "free@example.com", password: "demo1234" },
  { label: "Yönetici", email: "admin@example.com", password: "demo1234" },
];
