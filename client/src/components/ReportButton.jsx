import { useState } from 'react';
import { Flag } from 'lucide-react';

export default function ReportButton({ onReport }) {
  const [reported, setReported] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (reported || loading) return;
    setLoading(true);
    try {
      await onReport();
      setReported(true);
    } catch {
      // Silently ignore if rate limited
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={reported || loading}
      className={`inline-flex items-center gap-1 text-xs font-medium transition cursor-pointer ${
        reported ? 'text-red-500' : 'text-slate-400 hover:text-red-600'
      }`}
    >
      <Flag className="w-3.5 h-3.5" />
      <span>{reported ? 'Reported' : 'Report'}</span>
    </button>
  );
}