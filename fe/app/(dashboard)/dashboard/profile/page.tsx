"use client";

import { useAuth } from "@/contexts/AuthContext";
import { profileApi } from "@/lib/api";
import type { User } from "@/lib/types";
import { useEffect, useState } from "react";

interface FormData {
  name: string;
  bio: string;
  avatar: string;
}
interface FormErrors {
  name?: string;
  bio?: string;
  avatar?: string;
  general?: string;
}

export default function ProfilePage() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [form, setForm] = useState<FormData>({ name: "", bio: "", avatar: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    profileApi
      .get()
      .then((res) => {
        setProfile(res.user);
        setForm({
          name: res.user.name,
          bio: res.user.bio || "",
          avatar: res.user.avatar || "",
        });
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim()) e.name = "Name is required";
    else if (form.name.trim().length < 2) e.name = "Minimum 2 characters";
    if (form.bio.length > 300) e.bio = "Maximum 300 characters";
    if (form.avatar && !/^https?:\/\/.+/.test(form.avatar))
      e.avatar = "Must be a valid URL";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSaving(true);
    setErrors({});
    setSuccessMsg("");
    try {
      const res = await profileApi.update({
        name: form.name.trim(),
        bio: form.bio || undefined,
        avatar: form.avatar || undefined,
      });
      setProfile(res.user);
      updateUser(res.user);
      setSuccessMsg("Profile updated successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: unknown) {
      setErrors({
        general: err instanceof Error ? err.message : "Update failed",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse max-w-2xl">
        <div className="h-8 bg-slate-200 rounded-xl w-48" />
        <div className="h-64 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-8 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Your Profile</h1>
        <p className="text-slate-500 mt-1">Manage your personal information</p>
      </div>

      {/* Profile card */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
        {/* Avatar + name */}
        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center overflow-hidden shrink-0"
            style={{
              background: "linear-gradient(135deg, #7c3aed22, #4f46e522)",
            }}
          >
            {profile?.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span
                className="text-2xl font-bold"
                style={{ color: "var(--primary)" }}
              >
                {profile?.name?.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {profile?.name}
            </h2>
            <p className="text-slate-400 text-sm">{profile?.email}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Member since{" "}
              {new Date(profile?.createdAt || "").toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 border border-slate-100 rounded-xl overflow-hidden mb-6">
          <div className="px-4 py-3 bg-slate-50">
            <p className="text-xs text-slate-400">Total Notes</p>
            <p className="text-lg font-bold text-slate-800">
              {profile?._count?.notes ?? 0}
            </p>
          </div>
        </div>

        {/* Edit form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {errors.general}
            </div>
          )}
          {successMsg && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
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
                  d="M5 13l4 4L19 7"
                />
              </svg>
              {successMsg}
            </div>
          )}

          {/* Name */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Your display name"
              className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all ${
                errors.name
                  ? "border-red-400 bg-red-50"
                  : "border-slate-200 bg-slate-50 hover:border-slate-300 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 focus:bg-white"
              }`}
            />
            {errors.name && (
              <p className="text-red-500 text-xs">{errors.name}</p>
            )}
          </div>

          {/* Bio */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Bio{" "}
              <span className="text-slate-400 font-normal">
                ({form.bio.length}/300)
              </span>
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              placeholder="Tell us a bit about yourself..."
              className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all resize-none ${
                errors.bio
                  ? "border-red-400 bg-red-50"
                  : "border-slate-200 bg-slate-50 hover:border-slate-300 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 focus:bg-white"
              }`}
            />
            {errors.bio && <p className="text-red-500 text-xs">{errors.bio}</p>}
          </div>

          {/* Avatar URL */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Avatar URL
            </label>
            <input
              type="url"
              value={form.avatar}
              onChange={(e) =>
                setForm((f) => ({ ...f, avatar: e.target.value }))
              }
              placeholder="https://example.com/avatar.jpg"
              className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all ${
                errors.avatar
                  ? "border-red-400 bg-red-50"
                  : "border-slate-200 bg-slate-50 hover:border-slate-300 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 focus:bg-white"
              }`}
            />
            {errors.avatar && (
              <p className="text-red-500 text-xs">{errors.avatar}</p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm shadow-md shadow-violet-300/40 hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
              style={{
                background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
              }}
            >
              {isSaving ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                setForm({
                  name: profile?.name || "",
                  bio: profile?.bio || "",
                  avatar: profile?.avatar || "",
                })
              }
              className="px-6 py-2.5 text-slate-600 font-semibold rounded-xl hover:bg-slate-100 transition-colors text-sm"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
