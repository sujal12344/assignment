"use client";

import { useAuth } from "@/contexts/AuthContext";
import { noteApi, profileApi } from "@/lib/api";
import type { Note, User } from "@/lib/types";
import Link from "next/link";
import { useEffect, useState } from "react";

const CATEGORY_CONFIG = {
  PERSONAL: {
    label: "Personal",
    bg: "bg-violet-100",
    text: "text-violet-700",
    dot: "bg-violet-500",
  },
  WORK: {
    label: "Work",
    bg: "bg-blue-100",
    text: "text-blue-700",
    dot: "bg-blue-500",
  },
  IDEA: {
    label: "Idea",
    bg: "bg-amber-100",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
  OTHER: {
    label: "Other",
    bg: "bg-slate-100",
    text: "text-slate-600",
    dot: "bg-slate-400",
  },
};

const StatCard = ({
  label,
  value,
  icon,
  gradient,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  gradient: string;
}) => (
  <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group cursor-default">
    <div
      className={`inline-flex w-11 h-11 rounded-xl items-center justify-center text-white mb-4 shadow-md group-hover:scale-110 transition-transform duration-200 ${gradient}`}
    >
      {icon}
    </div>
    <p className="text-3xl font-extrabold text-slate-900">{value}</p>
    <p className="text-sm text-slate-400 mt-1">{label}</p>
  </div>
);

export default function DashboardPage() {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [recentNotes, setRecentNotes] = useState<Note[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    pinned: 0,
    work: 0,
    personal: 0,
    idea: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, allRes] = await Promise.all([
          profileApi.get(),
          noteApi.getAll({ limit: 100 }),
        ]);
        setProfile(profileRes.user);
        const notes = allRes.notes;
        setStats({
          total: notes.length,
          pinned: notes.filter((n) => n.isPinned).length,
          work: notes.filter((n) => n.category === "WORK").length,
          personal: notes.filter((n) => n.category === "PERSONAL").length,
          idea: notes.filter((n) => n.category === "IDEA").length,
        });
        setRecentNotes(notes.slice(0, 6));
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const firstName = (profile?.name || authUser?.name)?.split(" ")[0];

  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse max-w-5xl">
        <div className="h-10 bg-slate-200 rounded-xl w-72" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-2xl" />
          ))}
        </div>
        <div className="h-48 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-7 max-w-5xl animate-fade-in-up">
      {/* Welcome banner */}
      <div
        className="rounded-2xl p-7 text-white relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #7c3aed 0%, #4338ca 100%)",
        }}
      >
        {/* Decorative orbs */}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full opacity-20" style={{ background: "radial-gradient(circle, #fff 0%, transparent 70%)" }} />
          <div className="absolute bottom-0 left-1/3 w-32 h-32 rounded-full opacity-10" style={{ background: "radial-gradient(circle, #a78bfa 0%, transparent 70%)" }} />
          <div className="absolute top-4 left-10 w-24 h-24 rounded-full opacity-10" style={{ background: "radial-gradient(circle, #60a5fa 0%, transparent 70%)" }} />
        </div>
        <div className="flex items-center justify-between relative z-10">
          <div>
            <p className="text-violet-200 text-sm font-medium mb-1">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
            <h1 className="text-2xl font-extrabold">
              Welcome back, {firstName}! 👋
            </h1>
            <p className="text-violet-200 mt-1.5 text-sm">
              You have <span className="font-bold text-white">{stats.total}</span> note{stats.total !== 1 ? "s" : ""} — keep
              it up.
            </p>
          </div>
          <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white/10 items-center justify-center backdrop-blur-sm border border-white/20">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Notes"
          value={stats.total}
          gradient="bg-linear-to-br from-violet-500 to-purple-600"
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          }
        />
        <StatCard
          label="Pinned"
          value={stats.pinned}
          gradient="bg-linear-to-br from-amber-400 to-orange-500"
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
              />
            </svg>
          }
        />
        <StatCard
          label="Work Notes"
          value={stats.work}
          gradient="bg-linear-to-br from-blue-500 to-indigo-600"
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          }
        />
        <StatCard
          label="Personal"
          value={stats.personal}
          gradient="bg-linear-to-br from-emerald-400 to-teal-600"
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          }
        />
      </div>

      {/* Recent notes */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800">Recent Notes</h3>
          <Link
            href="/dashboard/notes"
            className="text-sm font-medium text-violet-600 hover:text-violet-700 transition-colors"
          >
            View all →
          </Link>
        </div>

        {recentNotes.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-4"
              style={{ background: "#f8fafc", border: "2px dashed #e2e8f0" }}
            >
              <svg
                className="w-7 h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>
            <p className="text-slate-400 text-sm mb-3">
              No notes yet. Start capturing your ideas!
            </p>
            <Link
              href="/dashboard/notes"
              className="text-sm font-semibold text-violet-600 hover:text-violet-700"
            >
              Create your first note →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-x divide-y divide-slate-100">
            {recentNotes.map((note) => {
              const cat = CATEGORY_CONFIG[note.category];
              return (
                <div
                  key={note.id}
                  className="bg-white p-5 hover:bg-slate-50/80 transition-all group cursor-pointer"
                  onClick={() => window.location.href = '/dashboard/notes'}
                >
                  {/* Category + pin */}
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cat.bg} ${cat.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${cat.dot}`} />
                      {cat.label}
                    </span>
                    {note.isPinned && (
                      <svg
                        className="w-3.5 h-3.5 text-amber-400"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-800 truncate mb-1">
                    {note.title}
                  </p>
                  {note.content && (
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {note.content}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
