import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';

function ProgressBar({ label, pct, colorClass }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-semibold text-slate-700">
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function ScorecardCharts({ scorecard }) {
  const { salaryPunctuality, hmoBreakdown, roleAccuracy, salaryRanges } = scorecard;

  const salaryChartData = ['<₦100k', '₦100k–₦250k', '₦250k–₦500k', '₦500k+'].map((range) => ({
    range,
    count: salaryRanges[range] || 0,
  }));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-6 shadow-sm">
      <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
        Company Red Flag Summary
      </h2>

      <div className="grid sm:grid-cols-3 gap-6">
        {/* Salary Punctuality */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-slate-900">Salary Punctuality</h3>
          <ProgressBar label="Always on time" pct={salaryPunctuality.alwaysOnTimePct} colorClass="bg-emerald-500" />
          <ProgressBar label="Sometimes late" pct={salaryPunctuality.sometimesLatePct} colorClass="bg-amber-400" />
          <ProgressBar label="Always late" pct={salaryPunctuality.alwaysLatePct} colorClass="bg-red-500" />
        </div>

        {/* Health Benefits */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-slate-900">Health Benefits (HMO)</h3>
          <ProgressBar label="Real HMO" pct={hmoBreakdown.realHmoPct} colorClass="bg-emerald-500" />
          <ProgressBar label="Reimbursement" pct={hmoBreakdown.reimbursementPct} colorClass="bg-amber-400" />
          <ProgressBar label="None" pct={hmoBreakdown.nonePct} colorClass="bg-red-500" />
        </div>

        {/* Role Accuracy */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-slate-900">Role Accuracy</h3>
          <ProgressBar label="Matches role" pct={roleAccuracy.matchesRolePct} colorClass="bg-emerald-500" />
          <ProgressBar label="Personal errands" pct={roleAccuracy.mixedErrandsPct} colorClass="bg-amber-400" />
          <ProgressBar label="Completely diff." pct={roleAccuracy.completelyDifferentPct} colorClass="bg-red-500" />
        </div>
      </div>

      {/* Reported Monthly Salary Chart */}
      <div className="pt-4 border-t border-slate-100">
        <h3 className="text-xs font-bold text-slate-900 mb-3">
          Reported Monthly Salary Distribution (NGN)
        </h3>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salaryChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: '#f1f5f9' }}
                contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
              />
              <Bar dataKey="count" name="Workers" radius={[6, 6, 0, 0]}>
                {salaryChartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.count > 0 ? '#059669' : '#e2e8f0'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}