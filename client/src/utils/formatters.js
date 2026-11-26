export function getSalaryBadgeStyle(pct) {
  if (pct >= 75) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (pct >= 45) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-red-50 text-red-700 border-red-200';
}

export function getHmoBadgeStyle(status) {
  if (status === 'Real HMO') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === 'Reimbursement only') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (status === 'None') return 'bg-red-50 text-red-700 border-red-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
}

export function timeAgo(dateInput) {
  const date = new Date(dateInput);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function buildShareText(company, scorecard) {
  const url = window.location.href;
  return `WorkCheckNG Scorecard for ${company.name} (${company.location}):\n` +
    `• Pays on Time: ${scorecard.salaryPunctuality.alwaysOnTimePct}%\n` +
    `• HMO: ${scorecard.hmoBreakdown.topStatus}\n` +
    `• Role Matches Job Title: ${scorecard.roleAccuracy.matchesRolePct}%\n` +
    `Based on ${scorecard.totalReviews} anonymous worker review(s).\n` +
    `Check full red flags & comments: ${url}`;
}