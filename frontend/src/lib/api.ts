const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function api<T>(
  path: string,
  opts: { token?: string; method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: opts.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    ...(opts.body ? { body: JSON.stringify(opts.body) } : {}),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `API error ${res.status}`);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Typed API methods ─────────────────────────────────────────────────────────

export interface LoginResponse {
  success: boolean;
  data: { access_token: string; token_type: string };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: { total: number; limit: number; offset: number };
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "viewer" | "analyst" | "admin";
  is_active: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  description: string | null;
  date: string;
  created_at: string;
}

export interface DashboardSummary {
  total_income: number;
  total_expenses: number;
  net_balance: number;
  record_count: number;
}

export interface CategoryBreakdown {
  category: string;
  type: string;
  total: number;
  percentage: number;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expense: number;
  net: number;
}

export interface RecentActivity {
  id: string;
  amount: number;
  type: string;
  category: string;
  description: string | null;
  date: string;
  created_at: string;
  user_name: string;
  user_email: string;
}

export const authApi = {
  login: (email: string, password: string) =>
    api<LoginResponse>("/api/auth/login", { method: "POST", body: { email, password } }),
  register: (token: string, data: { email: string; password: string; full_name: string; role: string }) =>
    api<ApiResponse<User>>("/api/auth/register", { method: "POST", token, body: data }),
};

export const usersApi = {
  list: (token: string) => api<ApiResponse<User[]>>("/api/users", { token }),
  updateStatus: (token: string, userId: string, isActive: boolean) =>
    api<ApiResponse<User>>(`/api/users/${userId}/status`, {
      method: "PATCH",
      token,
      body: { is_active: isActive },
    }),
};

export const recordsApi = {
  list: (token: string, params?: { [key: string]: string | number }) => {
    const qs = params ? "?" + new URLSearchParams(params as { [key: string]: string }).toString() : "";
    return api<ApiResponse<Transaction[]>>(`/api/records${qs}`, { token });
  },
  create: (token: string, data: Omit<Transaction, "id" | "user_id" | "created_at">) =>
    api<ApiResponse<Transaction>>("/api/records", { method: "POST", token, body: data }),
  update: (token: string, id: string, data: Partial<Omit<Transaction, "id" | "user_id" | "created_at">>) =>
    api<ApiResponse<Transaction>>(`/api/records/${id}`, { method: "PUT", token, body: data }),
  delete: (token: string, id: string) =>
    api<void>(`/api/records/${id}`, { method: "DELETE", token }),
};

export const dashboardApi = {
  summary: (token: string) => api<ApiResponse<DashboardSummary>>("/api/dashboard/summary", { token }),
  categoryBreakdown: (token: string) =>
    api<ApiResponse<CategoryBreakdown[]>>("/api/dashboard/category-breakdown", { token }),
  monthlyTrend: (token: string) =>
    api<ApiResponse<MonthlyTrend[]>>("/api/dashboard/monthly-trend", { token }),
  recentActivity: (token: string) =>
    api<ApiResponse<RecentActivity[]>>("/api/dashboard/recent-activity", { token }),
};
