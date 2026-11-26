import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 font-extrabold text-lg tracking-tight text-slate-900"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600 text-white text-sm">
            WC
          </span>
          <span>
            WorkCheck<span className="text-emerald-600">NG</span>
          </span>
        </Link>

        <Link
          to="/submit"
          className="inline-flex items-center px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
        >
          + Drop Review
        </Link>
      </div>
    </header>
  );
}