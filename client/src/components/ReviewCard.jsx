import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, MapPin, Briefcase, ThumbsUp } from 'lucide-react';
import { api } from '../api/client';
import { timeAgo } from '../utils/formatters';
import CommentSection from './CommentSection';
import ReportButton from './ReportButton';

const STORAGE_KEY = 'wc_upvoted_reviews';

function hasUpvoted(reviewId) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return saved.includes(reviewId);
  } catch {
    return false;
  }
}

function markUpvoted(reviewId) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!saved.includes(reviewId)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved, reviewId]));
    }
  } catch {
    // Ignore storage errors
  }
}

export default function ReviewCard({ review, showCompany = false }) {
  const [showComments, setShowComments] = useState(false);
  const [commentCount, setCommentCount] = useState(review.commentCount || 0);
  const [upvotes, setUpvotes] = useState(review.upvotes || 0);
  const [upvoted, setUpvoted] = useState(() => hasUpvoted(review.id));
  const [upvoting, setUpvoting] = useState(false);

  const handleUpvote = async () => {
    if (upvoted || upvoting) return;
    setUpvoting(true);
    setUpvoted(true);
    setUpvotes((prev) => prev + 1);
    markUpvoted(review.id);

    try {
      const res = await api.upvoteReview(review.id);
      if (typeof res.upvotes === 'number') {
        setUpvotes(res.upvotes);
      }
    } catch {
      // Revert if request fails
      setUpvoted(false);
      setUpvotes((prev) => Math.max(0, prev - 1));
    } finally {
      setUpvoting(false);
    }
  };

  return (
    <article className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
      {/* Post Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
            ANON
          </div>
          <div>
            {showCompany && review.companySlug && (
              <Link
                to={`/company/${review.companySlug}`}
                className="inline-block text-xs font-extrabold text-emerald-700 hover:underline mb-0.5"
              >
                @{review.companyName || review.companySlug} → View Charts
              </Link>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm text-slate-900">{review.jobTitle}</span>
              <span className="text-xs text-slate-400">• {timeAgo(review.createdAt)}</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {review.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="w-3 h-3" /> {review.salaryRange}/mo
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Red/Green Flag Pills */}
      <div className="flex flex-wrap gap-2 mt-3.5">
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
            review.salaryPayment === 'Always on time'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : review.salaryPayment === 'Sometimes late'
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          Salary: {review.salaryPayment}
        </span>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
            review.hmoBenefits === 'Real HMO'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : review.hmoBenefits === 'Reimbursement only'
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          HMO: {review.hmoBenefits}
        </span>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
            review.roleAccuracy === 'Matches role'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}
        >
          Role: {review.roleAccuracy}
        </span>
      </div>

      {/* Post Note */}
      {review.note && (
        <p className="text-sm text-slate-800 leading-relaxed mt-3.5 whitespace-pre-line">
          {review.note}
        </p>
      )}

      {/* Social Action Bar */}
      <div className="flex items-center justify-between pt-3.5 mt-4 border-t border-slate-100">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleUpvote}
            disabled={upvoted || upvoting}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
              upvoted
                ? 'text-emerald-700'
                : 'text-slate-600 hover:text-emerald-700'
            }`}
          >
            <ThumbsUp className={`w-4 h-4 ${upvoted ? 'fill-emerald-600 text-emerald-600' : ''}`} />
            <span>Same Experience {upvotes > 0 ? `(${upvotes})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 transition cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>
              {commentCount} {commentCount === 1 ? 'Comment' : 'Comments'}
            </span>
          </button>
        </div>

        <ReportButton onReport={() => api.reportReview(review.id)} />
      </div>

      {/* Expandable Comments */}
      {showComments && (
        <CommentSection
          reviewId={review.id}
          onCommentAdded={() => setCommentCount((c) => c + 1)}
        />
      )}
    </article>
  );
}