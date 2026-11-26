import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Share2, Check, Plus } from 'lucide-react';
import { api } from '../api/client';
import { buildShareText } from '../utils/formatters';
import ScorecardCharts from '../components/ScorecardCharts';
import ReviewCard from '../components/ReviewCard';

export default function CompanyProfile() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getCompanyProfile(slug)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleShare = async () => {
    if (!data) return;
    const text = buildShareText(data.company, data.scorecard);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading company scorecard...</div>;
  }

  if (error || !data) {
    return (
      <div className="py-12 text-center space-y-3">
        <p className="text-red-600 font-medium">{error || 'Company not found.'}</p>
        <Link to="/" className="text-sm font-semibold text-emerald-700 hover:underline">
          ← Back to Home
        </Link>
      </div>
    );
  }

  const { company, scorecard, reviews } = data;

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-block text-sm font-medium text-slate-500 hover:text-slate-800">
        ← Back to Feed
      </Link>

      {/* Company Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{company.name}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {company.location} • {scorecard.totalReviews}{' '}
            {scorecard.totalReviews === 1 ? 'anonymous post' : 'anonymous posts'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? 'Copied for WhatsApp/X!' : 'Share Scorecard'}</span>
          </button>

          <Link
            to="/submit"
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Post</span>
          </Link>
        </div>
      </div>

      {/* Visual Summary Charts */}
      <ScorecardCharts scorecard={scorecard} />

      {/* Anonymous Posts & Comments Feed */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
          Anonymous Worker Posts ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            No visible posts yet for {company.name}.
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}