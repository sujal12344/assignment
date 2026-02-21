// ─── User Types ───────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  bio?: string | null;
  avatar?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    notes: number;
  };
}

// ─── Note Types ───────────────────────────────────────────────────────────────
export type Category = "PERSONAL" | "WORK" | "IDEA" | "OTHER";

export interface Note {
  id: string;
  title: string;
  content?: string | null;
  category: Category;
  isPinned: boolean;
  tags: string[];
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteFormData {
  title: string;
  content?: string;
  category?: Category;
  isPinned?: boolean;
  tags?: string[];
}

export interface NoteFilters {
  search?: string;
  category?: Category | "";
  isPinned?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: "asc" | "desc";
}

// ─── API Response Types ───────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface NotesResponse {
  success: boolean;
  notes: Note[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface NoteResponse {
  success: boolean;
  message?: string;
  note: Note;
}

export interface ProfileResponse {
  success: boolean;
  user: User;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: { msg: string; path: string }[];
}


