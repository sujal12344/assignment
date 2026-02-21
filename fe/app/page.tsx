import Link from "next/link";

const features = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: "Secure Auth",
    description: "JWT-based login & registration with bcrypt password hashing and protected routes.",
    accent: "#7c3aed",
    bg: "rgba(124,58,237,0.08)",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    title: "Smart Notes",
    description: "Create, edit, pin & categorise notes. Full-text search across all your content.",
    accent: "#2563eb",
    bg: "rgba(37,99,235,0.08)",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
      </svg>
    ),
    title: "Categories & Tags",
    description: "Organise with Work, Personal, Idea categories and custom searchable tags.",
    accent: "#d97706",
    bg: "rgba(217,119,6,0.08)",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    title: "Your Profile",
    description: "Manage your name, bio, and avatar. Your data, your identity.",
    accent: "#059669",
    bg: "rgba(5,150,105,0.08)",
  },
];

const stats = [
  { label: "Built with", value: "Next.js 16" },
  { label: "Backend", value: "Express 5" },
  { label: "Database", value: "PostgreSQL" },
  { label: "ORM", value: "Prisma 7" },
];

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col overflow-hidden" style={{ background: "#f8f7ff" }}>

      {/* ── Ambient glow ── */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-200 h-150 rounded-full opacity-30 blur-[120px]"
          style={{ background: "radial-gradient(circle, #7c3aed 0%, #4f46e5 50%, transparent 100%)" }} />
        <div className="absolute bottom-0 -left-40 w-100 h-100 rounded-full opacity-15 blur-[100px]"
          style={{ background: "radial-gradient(circle, #2563eb, transparent)" }} />
        <div className="absolute bottom-0 -right-20 w-75 h-75 rounded-full opacity-10 blur-[80px]"
          style={{ background: "radial-gradient(circle, #7c3aed, transparent)" }} />
      </div>

      {/* ── Nav ── */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <span className="font-bold text-slate-900 text-sm">NoteSpace</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors px-3 py-1.5">
            Sign in
          </Link>
          <Link href="/register"
            className="text-sm font-semibold text-white px-4 py-2 rounded-xl transition-all hover:opacity-90 hover:shadow-lg hover:shadow-violet-200/60"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
            Get started
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-3xl w-full text-center">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-8 border"
            style={{ background: "rgba(124,58,237,0.08)", borderColor: "rgba(124,58,237,0.2)", color: "#7c3aed" }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#7c3aed" }} />
            Full-Stack &middot; Next.js &middot; Node.js &middot; PostgreSQL
          </div>

          {/* Logo mark */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-8 shadow-2xl shadow-violet-300/40"
            style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)" }}>
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-7xl font-extrabold text-slate-900 leading-[1.05] tracking-tight mb-6">
            Your ideas,{" "}
            <span className="text-transparent bg-clip-text"
              style={{ backgroundImage: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 60%, #2563eb 100%)" }}>
              beautifully
            </span>
            <br />organised.
          </h1>

          <p className="text-xl text-slate-500 max-w-xl mx-auto mb-10 leading-relaxed">
            NoteSpace is a minimal, powerful note-taking app — with categories, pinning,
            full-text search, and secure authentication.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-20">
            <Link href="/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 text-white font-semibold rounded-2xl text-sm shadow-xl shadow-violet-300/40 transition-all hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-violet-300/50"
              style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)" }}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
              Get started — it&apos;s free
            </Link>
            <Link href="/login"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-slate-700 font-semibold rounded-2xl text-sm border border-slate-200 shadow-sm hover:border-slate-300 hover:bg-slate-50/80 hover:-translate-y-0.5 transition-all">
              Sign in to your account
            </Link>
          </div>

          {/* Stats strip */}
          <div className="inline-flex items-center gap-0 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-16 divide-x divide-slate-100">
            {stats.map((s) => (
              <div key={s.label} className="px-5 py-3 text-center">
                <p className="text-xs text-slate-400 mb-0.5">{s.label}</p>
                <p className="text-sm font-bold text-slate-800">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Feature cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {features.map((f) => (
              <div key={f.title}
                className="bg-white border border-slate-100 rounded-2xl p-5 text-left shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group">
                <div className="inline-flex w-10 h-10 rounded-xl items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{ background: f.bg, color: f.accent }}>
                  {f.icon}
                </div>
                <h3 className="font-semibold text-slate-800 mb-1.5 text-sm">{f.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="relative z-10 py-5 text-center text-xs text-slate-400 border-t border-slate-200/60">
        Built with Next.js 16 &middot; Express &middot; Prisma &middot; PostgreSQL &middot; TailwindCSS
      </footer>
    </main>
  );
}
