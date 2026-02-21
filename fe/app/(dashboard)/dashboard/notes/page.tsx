"use client";

import { noteApi } from "@/lib/api";
import type { Category, Note, NoteFormData } from "@/lib/types";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Category config ─────────────────────────────────────────────────────────
const CATEGORIES: {
  value: Category | "ALL";
  label: string;
  color: string;
  bg: string;
}[] = [
  { value: "ALL", label: "All", color: "text-slate-600", bg: "bg-slate-100" },
  {
    value: "PERSONAL",
    label: "Personal",
    color: "text-violet-700",
    bg: "bg-violet-100",
  },
  { value: "WORK", label: "Work", color: "text-blue-700", bg: "bg-blue-100" },
  { value: "IDEA", label: "Idea", color: "text-amber-700", bg: "bg-amber-100" },
  {
    value: "OTHER",
    label: "Other",
    color: "text-slate-600",
    bg: "bg-slate-100",
  },
];

const getCategoryStyle = (cat: Category) =>
  CATEGORIES.find((c) => c.value === cat) ?? CATEGORIES[CATEGORIES.length - 1];

// ─── Blank form ───────────────────────────────────────────────────────────────
const blankForm = (): NoteFormData => ({
  title: "",
  content: "",
  category: "OTHER",
  isPinned: false,
  tags: [],
});

// ─── Component ────────────────────────────────────────────────────────────────
export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<Category | "ALL">("ALL");
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState<Note | null>(null);
  const [form, setForm] = useState<NoteFormData>(blankForm());
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchNotes = useCallback(async (q = search, cat = activeFilter) => {
    setIsLoading(true);
    try {
      const res = await noteApi.getAll({
        search: q || undefined,
        category: cat === "ALL" ? undefined : cat,
        limit: 50,
        sortBy: "createdAt",
        order: "desc",
      });
      // Pinned first
      const sorted = [...res.notes].sort(
        (a, b) => Number(b.isPinned) - Number(a.isPinned),
      );
      setNotes(sorted);
    } catch {
      setNotes([]);
    } finally {
      setIsLoading(false);
    }
  }, []); // eslint-disable-line

  useEffect(() => {
    fetchNotes(search, activeFilter);
  }, []); // eslint-disable-line

  // ── Debounced search ───────────────────────────────────────────────────────
  const handleSearch = (val: string) => {
    setSearch(val);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchNotes(val, activeFilter), 400);
  };

  const handleCategoryFilter = (cat: Category | "ALL") => {
    setActiveFilter(cat);
    fetchNotes(search, cat);
    setSelected(new Set());
  };

  // ── Modal helpers ──────────────────────────────────────────────────────────
  const openCreate = () => {
    setEditNote(null);
    setForm(blankForm());
    setFormErrors({});
    setTagInput("");
    setShowModal(true);
  };
  const openEdit = (n: Note) => {
    setEditNote(n);
    setForm({
      title: n.title,
      content: n.content ?? "",
      category: n.category,
      isPinned: n.isPinned,
      tags: n.tags,
    });
    setFormErrors({});
    setTagInput("");
    setShowModal(true);
  };
  const closeModal = () => {
    setShowModal(false);
    setEditNote(null);
  };

  const validateForm = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required";
    else if (form.title.length > 200) e.title = "Max 200 characters";
    if (form.content && form.content.length > 5000)
      e.content = "Max 5 000 characters";
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setIsSaving(true);
    try {
      const payload: NoteFormData = {
        title: form.title.trim(),
        content: form.content || undefined,
        category: form.category,
        isPinned: form.isPinned,
        tags: form.tags,
      };
      if (editNote) {
        await noteApi.update(editNote.id, payload);
      } else {
        await noteApi.create(payload);
      }
      closeModal();
      fetchNotes(search, activeFilter);
    } catch (err: unknown) {
      setFormErrors({
        general: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ── Pin toggle ─────────────────────────────────────────────────────────────
  const handleTogglePin = async (id: string) => {
    try {
      await noteApi.togglePin(id);
      fetchNotes(search, activeFilter);
    } catch {
      /* ignore */
    }
  };

  // ── Delete (single) ────────────────────────────────────────────────────────
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this note?")) return;
    try {
      await noteApi.delete(id);
      setSelected((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
      fetchNotes(search, activeFilter);
    } catch {
      /* ignore */
    }
  };

  // ── Bulk delete ────────────────────────────────────────────────────────────
  const handleBulkDelete = async () => {
    if (!selected.size) return;
    if (!confirm(`Delete ${selected.size} note(s)?`)) return;
    setIsDeleting(true);
    try {
      await noteApi.deleteMany(Array.from(selected));
      setSelected(new Set());
      fetchNotes(search, activeFilter);
    } catch {
      /* ignore */
    } finally {
      setIsDeleting(false);
    }
  };

  // ── Tag helpers ────────────────────────────────────────────────────────────
  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !form.tags?.includes(t))
      setForm((f) => ({ ...f, tags: [...(f.tags ?? []), t] }));
    setTagInput("");
  };
  const removeTag = (t: string) =>
    setForm((f) => ({ ...f, tags: f.tags?.filter((x) => x !== t) ?? [] }));

  // ── Selection ──────────────────────────────────────────────────────────────
  const toggleSelect = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const toggleSelectAll = () => {
    if (selected.size === notes.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(notes.map((n) => n.id)));
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* ── Page header ── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Notes</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {notes.length} note{notes.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-white font-semibold rounded-xl text-sm transition-all active:scale-95 shadow-md shadow-violet-300/40 hover:shadow-lg hover:shadow-violet-300/50 hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4v16m8-8H4"
            />
          </svg>
          New Note
        </button>
      </div>

      {/* ── Search + filters ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all hover:border-slate-300"
          />
          {search && (
            <button
              onClick={() => handleSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>

        {/* Category pills */}
        <div className="flex gap-1.5 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => handleCategoryFilter(cat.value)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeFilter === cat.value
                  ? `${cat.bg} ${cat.color} ring-1 ring-current`
                  : "bg-white border border-slate-200 text-slate-500 hover:border-slate-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Bulk action bar ── */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-violet-50 border border-violet-200 rounded-xl">
          <span className="text-sm font-medium text-violet-800">
            {selected.size} selected
          </span>
          <button
            onClick={handleBulkDelete}
            disabled={isDeleting}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white text-xs font-semibold rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : `Delete ${selected.size}`}
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="text-xs text-violet-600 hover:text-violet-800 font-medium"
          >
            Cancel
          </button>
        </div>
      )}

      {/* ── Notes grid ── */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3 animate-pulse"
            >
              <div className="h-4 bg-slate-200 rounded w-3/4" />
              <div className="h-3 bg-slate-200 rounded w-full" />
              <div className="h-3 bg-slate-200 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
            style={{
              background:
                "linear-gradient(135deg, rgba(124,58,237,0.1), rgba(79,70,229,0.1))",
            }}
          >
            <svg
              className="w-7 h-7"
              style={{ color: "var(--primary)" }}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </div>
          <p className="text-slate-600 font-semibold">No notes found</p>
          <p className="text-slate-400 text-sm mt-1">
            {search || activeFilter !== "ALL"
              ? "Try a different search or filter"
              : "Create your first note to get started"}
          </p>
          {!search && activeFilter === "ALL" && (
            <button
              onClick={openCreate}
              className="mt-4 px-5 py-2.5 text-white text-sm font-semibold rounded-xl"
              style={{
                background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
              }}
            >
              + New Note
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Select all row */}
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <button
              onClick={toggleSelectAll}
              className="hover:text-slate-600 transition-colors"
            >
              {selected.size === notes.length ? "Deselect all" : "Select all"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map((note) => {
              const catStyle = getCategoryStyle(note.category);
              const isSelected = selected.has(note.id);
              return (
                <div
                  key={note.id}
                  className={`bg-white rounded-2xl border p-5 flex flex-col gap-3 transition-all duration-200 hover:shadow-xl hover:-translate-y-1 group ${
                    isSelected
                      ? "border-violet-400 ring-2 ring-violet-200 shadow-md shadow-violet-100/60"
                      : "border-slate-100 hover:border-slate-200"
                  }`}
                >
                  {/* Top row: select + pin */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(note.id)}
                        className="w-4 h-4 rounded accent-violet-600 shrink-0"
                      />
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-md ${catStyle.bg} ${catStyle.color}`}
                      >
                        {note.category}
                      </span>
                      {note.isPinned && (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-600">
                          📌 Pinned
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleTogglePin(note.id)}
                      title={note.isPinned ? "Unpin" : "Pin"}
                      className={`opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-slate-100 ${
                        note.isPinned
                          ? "opacity-100! text-amber-500"
                          : "text-slate-400"
                      }`}
                    >
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill={note.isPinned ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-2">
                    {note.title}
                  </h3>

                  {/* Content preview */}
                  {note.content && (
                    <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">
                      {note.content}
                    </p>
                  )}

                  {/* Tags */}
                  {note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {note.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500"
                        >
                          #{tag}
                        </span>
                      ))}
                      {note.tags.length > 4 && (
                        <span className="text-[10px] text-slate-400">
                          +{note.tags.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-auto pt-3 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {new Date(note.updatedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(note)}
                        className="p-1.5 rounded-lg hover:bg-violet-50 text-slate-400 hover:text-violet-600 transition-colors"
                        title="Edit"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(note.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ── Create / Edit Modal ── */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
          style={{
            background: "rgba(15,23,42,0.65)",
            backdropFilter: "blur(6px)",
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-linear-to-r from-slate-50 to-white rounded-t-2xl">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                  <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <h2 className="font-bold text-slate-900">
                  {editNote ? "Edit Note" : "New Note"}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Modal body */}
            <div className="px-6 py-5 space-y-5">
              {formErrors.general && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  {formErrors.general}
                </div>
              )}

              {/* Title */}
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">
                  Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="Note title..."
                  className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all ${
                    formErrors.title
                      ? "border-red-400 bg-red-50"
                      : "border-slate-200 bg-slate-50 hover:border-slate-300 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 focus:bg-white"
                  }`}
                />
                {formErrors.title && (
                  <p className="text-red-500 text-xs">{formErrors.title}</p>
                )}
              </div>

              {/* Content */}
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">
                  Content{" "}
                  <span className="text-slate-400 font-normal text-xs">
                    ({form.content?.length ?? 0}/5000)
                  </span>
                </label>
                <textarea
                  rows={5}
                  value={form.content ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, content: e.target.value }))
                  }
                  placeholder="Write your note here..."
                  className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all resize-none ${
                    formErrors.content
                      ? "border-red-400 bg-red-50"
                      : "border-slate-200 bg-slate-50 hover:border-slate-300 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 focus:bg-white"
                  }`}
                />
                {formErrors.content && (
                  <p className="text-red-500 text-xs">{formErrors.content}</p>
                )}
              </div>

              {/* Category + Pin row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.category ?? "OTHER"}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        category: e.target.value as Category,
                      }))
                    }
                    className="w-full px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 focus:bg-white transition-all hover:border-slate-300"
                  >
                    {CATEGORIES.filter((c) => c.value !== "ALL").map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">
                    Pin note
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({ ...f, isPinned: !f.isPinned }))
                    }
                    className={`w-full px-3 py-3 rounded-xl border text-sm font-medium transition-colors ${
                      form.isPinned
                        ? "border-amber-300 bg-amber-50 text-amber-700"
                        : "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    {form.isPinned ? "📌 Pinned" : "📌 Pin this note"}
                  </button>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">
                  Tags
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Add a tag..."
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 focus:bg-white transition-all hover:border-slate-300"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-4 py-2.5 text-sm font-medium rounded-xl border border-slate-200 hover:border-slate-300 text-slate-600 transition-colors"
                  >
                    Add
                  </button>
                </div>
                {form.tags && form.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {form.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full"
                      >
                        #{tag}
                        <button
                          onClick={() => removeTag(tag)}
                          className="hover:text-red-500 transition-colors"
                        >
                          <svg
                            className="w-3 h-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl">
              <button
                onClick={closeModal}
                className="px-5 py-2.5 text-sm text-slate-600 font-medium rounded-xl hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-5 py-2.5 text-sm text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md shadow-violet-300/40 hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                }}
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    {editNote ? "Saving..." : "Creating..."}
                  </>
                ) : editNote ? (
                  "Save Changes"
                ) : (
                  "Create Note"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
