import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, PenSquare, TrendingUp, MessageSquare, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../api/client';
import CompanyCard from '../components/CompanyCard';
import ReviewCard from '../components/ReviewCard';

const LOCATION_FILTERS = ['All', 'Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Remote', 'Other'];
const FLAG_FILTERS = [
  { id: 'All', label: 'All Posts' },
  { id: 'late-salary', label: 'Late Salary' },
  { id: 'no-hmo', label: 'No HMO' },
  { id: 'role-mismatch', label: 'Role Mismatch' },
  { id: 'pays-on-time', label: 'Pays on Time' },
];

export default function Home() {
  const [feed, setFeed] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('feed'); // Mobile toggle: 'feed' | 'companies'
  const [locationFilter, setLocationFilter] = useState('All');
  const [flagFilter, setFlagFilter] = useState('All');
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [loadingCompanies, setLoadingCompanies] = useState(true);

  useEffect(() => {
    api
      .getFeed()
      .then(setFeed)
      .catch(() => {})
      .finally(() => setLoadingFeed(false));
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoadingCompanies(true);
      try {
        const data = await api.getCompanies(search.trim());
        setCompanies(data);
      } finally {
        setLoadingCompanies(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [search]);

  const filteredFeed = useMemo(() => {
    return feed.filter((post) => {
      if (locationFilter !== 'All' && post.location !== locationFilter) {
        return false;
      }
      if (flagFilter === 'late-salary') {
        return post.salaryPayment === 'Sometimes late' || post.salaryPayment === 'Always late';
      }
      if (flagFilter === 'no-hmo') {
        return post.hmoBenefits === 'None';
      }
      if (flagFilter === 'role-mismatch') {
        return (
          post.roleAccuracy === 'Mixed with personal errands' ||
          post.roleAccuracy === 'Completely different'
        );
      }
      if (flagFilter === 'pays-on-time') {
        return post.salaryPayment === 'Always on time';
      }
      return true;
    });
  }, [feed, locationFilter, flagFilter]);

  const hasActiveFilters = locationFilter !== 'All' || flagFilter !== 'All';

  const clearFilters = () => {
    setLocationFilter('All');
    setFlagFilter('All');
  };

  return (
    <div className="space-y-5">
      {/* Top Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (e.target.value.trim()) setActiveTab('companies');
          }}
          placeholder="Search any Nigerian company to view its red-flag charts & posts..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Mobile Feed / Companies Tabs */}
      <div className="flex lg:hidden bg-white rounded-xl border border-slate-200 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('feed')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeTab === 'feed' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" /> Live Feed
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('companies')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeTab === 'companies' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" /> Companies ({companies.length})
        </button>
      </div>

      {/* Main 2-Column Social Layout */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center: Live Anonymous Feed */}
        <section className={`lg:col-span-7 space-y-4 ${activeTab !== 'feed' ? 'hidden lg:block' : ''}`}>
          {/* X/FB Style Quick-Post Prompt */}
          <Link
            to="/submit"
            className="flex items-center gap-3 bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-400 transition shadow-sm"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
              ANON
            </div>
            <div className="flex-1 text-sm text-slate-400 bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5">
              Drop an anonymous workplace review or red flag...
            </div>
            <PenSquare className="w-5 h-5 text-emerald-600 shrink-0" />
          </Link>

          {/* Feed Filter Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                <span>Filter Feed</span>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                  {LOCATION_FILTERS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc === 'All' ? 'All Locations' : loc}
                    </option>
                  ))}
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Reset
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FLAG_FILTERS.map((flag) => (
                <button
                  key={flag.id}
                  type="button"
                  onClick={() => setFlagFilter(flag.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                    flagFilter === flag.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {flag.label}
                </button>
              ))}
            </div>
          </div>

          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
            Latest Anonymous Posts ({filteredFeed.length})
          </h2>

          {loadingFeed ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-40 rounded-2xl bg-slate-200/70 animate-pulse" />
              ))}
            </div>
          ) : filteredFeed.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-2">
              <p className="text-sm text-slate-500">
                {hasActiveFilters
                  ? 'No posts match your selected filters.'
                  : 'No anonymous posts yet. Be the first to share!'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFeed.map((post) => (
                <ReviewCard key={post.id} review={post} showCompany />
              ))}
            </div>
          )}
        </section>

        {/* Right Sidebar: Companies & Search Results */}
        <aside className={`lg:col-span-5 space-y-3 ${activeTab !== 'companies' ? 'hidden lg:block' : ''}`}>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
            {search.trim() ? `Matches for "${search.trim()}"` : 'Recently Reviewed Companies'}
          </h2>

          {loadingCompanies ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-24 rounded-xl bg-slate-200/70 animate-pulse" />
              ))}
            </div>
          ) : companies.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-6 text-center space-y-3">
              <p className="text-xs text-slate-500">
                {search.trim() ? `No company found for "${search.trim()}".` : 'No companies yet.'}
              </p>
              <Link
                to="/submit"
                className="inline-block px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold"
              >
                + Add This Company
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {companies.map((company) => (
                <CompanyCard key={company.id} company={company} />
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}