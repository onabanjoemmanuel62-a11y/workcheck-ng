const { db } = require('../config/firebase');

function buildScorecard(visibleReviews) {
  const total = visibleReviews.length;

  if (total === 0) {
    return {
      totalReviews: 0,
      salaryPunctuality: { alwaysOnTimePct: 0, sometimesLatePct: 0, alwaysLatePct: 0 },
      hmoBreakdown: { realHmoPct: 0, reimbursementPct: 0, nonePct: 0, topStatus: 'N/A' },
      roleAccuracy: { matchesRolePct: 0, mixedErrandsPct: 0, completelyDifferentPct: 0 },
      salaryRanges: {},
    };
  }

  const pct = (count) => Math.round((count / total) * 100);

  // Salary Punctuality
  const alwaysOnTime = visibleReviews.filter((r) => r.salaryPayment === 'Always on time').length;
  const sometimesLate = visibleReviews.filter((r) => r.salaryPayment === 'Sometimes late').length;
  const alwaysLate = visibleReviews.filter((r) => r.salaryPayment === 'Always late').length;

  // HMO / Benefits
  const realHmo = visibleReviews.filter((r) => r.hmoBenefits === 'Real HMO').length;
  const reimbursement = visibleReviews.filter((r) => r.hmoBenefits === 'Reimbursement only').length;
  const noHmo = visibleReviews.filter((r) => r.hmoBenefits === 'None').length;

  const hmoCounts = [
    { label: 'Real HMO', count: realHmo },
    { label: 'Reimbursement only', count: reimbursement },
    { label: 'None', count: noHmo },
  ].sort((a, b) => b.count - a.count);

  // Role Accuracy
  const matchesRole = visibleReviews.filter((r) => r.roleAccuracy === 'Matches role').length;
  const mixedErrands = visibleReviews.filter((r) => r.roleAccuracy === 'Mixed with personal errands').length;
  const completelyDifferent = visibleReviews.filter((r) => r.roleAccuracy === 'Completely different').length;

  // Salary Ranges distribution
  const salaryRanges = visibleReviews.reduce((acc, r) => {
    acc[r.salaryRange] = (acc[r.salaryRange] || 0) + 1;
    return acc;
  }, {});

  return {
    totalReviews: total,
    salaryPunctuality: {
      alwaysOnTimePct: pct(alwaysOnTime),
      sometimesLatePct: pct(sometimesLate),
      alwaysLatePct: pct(alwaysLate),
    },
    hmoBreakdown: {
      realHmoPct: pct(realHmo),
      reimbursementPct: pct(reimbursement),
      nonePct: pct(noHmo),
      topStatus: hmoCounts[0].label,
    },
    roleAccuracy: {
      matchesRolePct: pct(matchesRole),
      mixedErrandsPct: pct(mixedErrands),
      completelyDifferentPct: pct(completelyDifferent),
    },
    salaryRanges,
  };
}

async function recalculateCompanyStats(companySlug) {
  const snapshot = await db
    .collection('reviews')
    .where('companySlug', '==', companySlug)
    .get();

  const visibleReviews = snapshot.docs
    .map((doc) => doc.data())
    .filter((r) => !r.isHidden);

  const scorecard = buildScorecard(visibleReviews);

  await db.collection('companies').doc(companySlug).update({
    stats: {
      totalReviews: scorecard.totalReviews,
      paysOnTimePct: scorecard.salaryPunctuality.alwaysOnTimePct,
      topHmoStatus: scorecard.hmoBreakdown.topStatus,
    },
  });

  return scorecard;
}

module.exports = { buildScorecard, recalculateCompanyStats };