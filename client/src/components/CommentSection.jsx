import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { api } from '../api/client';
import { timeAgo } from '../utils/formatters';
import ReportButton from './ReportButton';

export default function CommentSection({ reviewId, onCommentAdded }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getComments(reviewId)
      .then(setComments)
      .catch(() => setError('Could not load comments.'))
      .finally(() => setLoading(false));
  }, [reviewId]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!body.trim() || posting) return;
    setPosting(true);
    setError('');
    try {
      const newComment = await api.postComment(reviewId, { body, website });
      setComments((prev) => [...prev, newComment]);
      setBody('');
      onCommentAdded?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
      {/* Reply Input */}
      <form onSubmit={handlePost} className="flex gap-2">
        <input
          type="text"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          tabIndex="-1"
          autoComplete="off"
        />
        <input
          type="text"
          maxLength={400}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write an anonymous reply..."
          className="flex-1 px-3.5 py-2 rounded-full border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="submit"
          disabled={posting || !body.trim()}
          className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {loading ? (
        <p className="text-xs text-slate-400">Loading replies...</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-slate-400">No replies yet. Be the first to comment anonymously.</p>
      ) : (
        <div className="space-y-2.5">
          {comments.map((c) => (
            <div key={c.id} className="bg-slate-50 rounded-xl px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">{c.anonLabel}</span>
                  <span className="text-[11px] text-slate-400">{timeAgo(c.createdAt)}</span>
                </div>
                <ReportButton onReport={() => api.reportComment(c.id)} />
              </div>
              <p className="text-sm text-slate-700 mt-1 whitespace-pre-line">{c.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}