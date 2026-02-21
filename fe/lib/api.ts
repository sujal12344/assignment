import type {
  AuthResponse,
  Note,
  NoteFilters,
  NoteFormData,
  NotesResponse,
  ProfileResponse,
  User,
} from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// ─── Token helpers ─────────────────────────────────────────────────────────────
export const getToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
};

export const setToken = (token: string): void => {
  localStorage.setItem("token", token);
  // Also set cookie so Next.js middleware can read it
  document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
};

export const removeToken = (): void => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  // Clear cookie
  document.cookie = "token=; path=/; max-age=0";
};

// ─── Fetch wrapper ─────────────────────────────────────────────────────────────
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    const message =
      data?.errors?.[0]?.msg || data?.message || "Something went wrong";
    throw new Error(message);
  }

  return data as T;
}

// ─── Auth APIs ─────────────────────────────────────────────────────────────────
export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  me: () => request<{ success: boolean; user: User }>("/auth/me"),
};

// ─── Profile APIs ──────────────────────────────────────────────────────────────
export const profileApi = {
  get: () => request<ProfileResponse>("/profile"),

  update: (payload: { name?: string; bio?: string; avatar?: string }) =>
    request<ProfileResponse>("/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

// ─── Note APIs ─────────────────────────────────────────────────────────────────
export const noteApi = {
  getAll: (filters: Partial<NoteFilters> = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== "" && val !== null) {
        params.set(key, String(val));
      }
    });
    const qs = params.toString();
    return request<NotesResponse>(`/notes${qs ? `?${qs}` : ""}`);
  },

  getById: (id: string) =>
    request<{ success: boolean; note: Note }>(`/notes/${id}`),

  create: (payload: NoteFormData) =>
    request<{ success: boolean; message: string; note: Note }>("/notes", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Partial<NoteFormData>) =>
    request<{ success: boolean; message: string; note: Note }>(`/notes/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  togglePin: (id: string) =>
    request<{ success: boolean; message: string; note: Note }>(
      `/notes/${id}/pin`,
      {
        method: "PATCH",
      },
    ),

  delete: (id: string) =>
    request<{ success: boolean; message: string }>(`/notes/${id}`, {
      method: "DELETE",
    }),

  deleteMany: (ids: string[]) =>
    request<{ success: boolean; message: string }>("/notes", {
      method: "DELETE",
      body: JSON.stringify({ ids }),
    }),
};
