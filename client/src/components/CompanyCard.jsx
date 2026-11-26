import { Link } from 'react-router-dom';
import { getSalaryBadgeStyle, getHmoBadgeStyle } from '../utils/formatters';

export default function CompanyCard({ company }) {
  const { name, slug, location, stats = {} } = company;
  const totalReviews = stats.totalReviews || 0;
  const paysOnTimePct = stats.paysOnTimePct ?? 0;
  const topHmoStatus = stats.topHmoStatus || 'N/A';

  return (
    <Link
      to={`/company/${slug}`}
      className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-emerald-400 hover:shadow-sm transition"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900 text-base">{name}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {location} • {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
          </p>
        </div>
        <span className="text-xs font-medium text-emerald-700 shrink-0">View →</span>
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getSalaryBadgeStyle(
            paysOnTimePct
          )}`}
        >
          Pays on Time: {paysOnTimePct}%
        </span>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getHmoBadgeStyle(
            topHmoStatus
          )}`}
        >
          HMO: {topHmoStatus}
        </span>
      </div>
    </Link>
  );
}