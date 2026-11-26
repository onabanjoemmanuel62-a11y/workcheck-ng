import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';

const LOCATIONS = ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Remote', 'Other'];
const SALARY_PAYMENTS = ['Always on time', 'Sometimes late', 'Always late'];
const HMO_OPTIONS = ['Real HMO', 'Reimbursement only', 'None'];
const ROLE_ACCURACY = ['Matches role', 'Mixed with personal errands', 'Completely different'];
const SALARY_RANGES = ['<₦100k', '₦100k–₦250k', '₦250k–₦500k', '₦500k+'];

export default function SubmitReview() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    companyName: '',
    location: 'Lagos',
    jobTitle: '',
    salaryPayment: '',
    hmoBenefits: '',
    roleAccuracy: '',
    salaryRange: '',
    note: '',
    website: '', // Hidden honeypot field for bots
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSelect = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.salaryPayment || !form.hmoBenefits || !form.roleAccuracy || !form.salaryRange) {
      setError('Please select an option for Salary Payment, HMO, Role Accuracy, and Salary Range.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitReview(form);
      if (res.companySlug) {
        navigate(`/company/${res.companySlug}`);
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <Link to="/" className="text-sm font-medium text-slate-500 hover:text-slate-800">
          ← Back to Home
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-2">
          Drop an Anonymous Review
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          No account, no email, no tracking. Help other Nigerian workers know what to expect.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6 shadow-sm"
      >
        {/* Hidden Honeypot Field — Do not remove */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex="-1"
            autoComplete="off"
            value={form.website}
            onChange={handleChange}
          />
        </div>

        {/* Company Name */}
        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1.5">
            Company Name *
          </label>
          <input
            type="text"
            name="companyName"
            required
            maxLength={100}
            value={form.companyName}
            onChange={handleChange}
            placeholder="e.g. Paystack, GTBank, Flutterwave"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <p className="text-xs text-slate-400 mt-1">
            If the company already exists, your review will be added to its profile automatically.
          </p>
        </div>

        {/* Location & Job Title */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              Location *
            </label>
            <select
              name="location"
              value={form.location}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              Job Title *
            </label>
            <input
              type="text"
              name="jobTitle"
              required
              maxLength={80}
              value={form.jobTitle}
              onChange={handleChange}
              placeholder="e.g. Frontend Dev, Customer Support"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Salary Payment */}
        <div>
          <label className="block text-sm font-bold text-slate-800 mb-2">
            Salary Payment *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {SALARY_PAYMENTS.map((opt) => (
              <button
                type="button"
                key={opt}
                onClick={() => handleSelect('salaryPayment', opt)}
                className={`px-3 py-2.5 rounded-xl border text-sm font-semibold transition text-center ${
                  form.salaryPayment === opt
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* HMO / Benefits */}
        <div>
          <label className="block text-sm font-bold text-slate-800 mb-2">
            HMO / Health Benefits *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {HMO_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt}
                onClick={() => handleSelect('hmoBenefits', opt)}
                className={`px-3 py-2.5 rounded-xl border text-sm font-semibold transition text-center ${
                  form.hmoBenefits === opt
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Job Description Accuracy */}
        <div>
          <label className="block text-sm font-bold text-slate-800 mb-2">
            Job Description Accuracy *
          </label>
          <div className="grid grid-cols-1 gap-2">
            {ROLE_ACCURACY.map((opt) => (
              <button
                type="button"
                key={opt}
                onClick={() => handleSelect('roleAccuracy', opt)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition text-left ${
                  form.roleAccuracy === opt
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Monthly Salary Range */}
        <div>
          <label className="block text-sm font-bold text-slate-800 mb-2">
            Monthly Salary Range (NGN) *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SALARY_RANGES.map((opt) => (
              <button
                type="button"
                key={opt}
                onClick={() => handleSelect('salaryRange', opt)}
                className={`px-3 py-2.5 rounded-xl border text-sm font-semibold transition text-center ${
                  form.salaryRange === opt
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Short Anonymous Note */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-bold text-slate-800">
              Short Anonymous Note <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <span className="text-xs text-slate-400">{form.note.length}/500</span>
          </div>
          <textarea
            name="note"
            rows={4}
            maxLength={500}
            value={form.note}
            onChange={handleChange}
            placeholder="Share anything helpful about management, work hours, or office culture..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
            Keep it factual. Do not post phone numbers or personal attacks.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm transition cursor-pointer"
        >
          {submitting ? 'Submitting Anonymously...' : 'Submit Anonymous Review'}
        </button>
      </form>
    </div>
  );
}