const express = require('express');
const router = express.Router();
const { db, FieldValue } = require('../config/firebase');
const slugify = require('../utils/slugify');
const { recalculateCompanyStats } = require('../utils/recalculateStats');
const { submitLimiter, reportLimiter } = require('../middleware/rateLimiter');
const honeypot = require('../middleware/honeypot');
const {
  LOCATIONS,
  SALARY_PAYMENT_OPTIONS,
  HMO_OPTIONS,
  ROLE_ACCURACY_OPTIONS,
  SALARY_RANGE_OPTIONS,
  REPORT_HIDE_THRESHOLD,
} = require('../utils/constants');

// GET /api/reviews/feed — Latest anonymous posts across all companies
router.get('/feed', async (req, res) => {
  try {
    const [reviewsSnap, companiesSnap] = await Promise.all([
      db.collection('reviews').orderBy('createdAt', 'desc').limit(40).get(),
      db.collection('companies').get(),
    ]);

    const companyMap = {};
    companiesSnap.docs.forEach((doc) => {
      companyMap[doc.id] = doc.data().name;
    });

    const feed = reviewsSnap.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          companyName: companyMap[data.companySlug] || data.companySlug,
          createdAt: data.createdAt?.toDate?.() || new Date(),
        };
      })
      .filter((r) => !r.isHidden)
      .slice(0, 30);

    res.json(feed);
  } catch (err) {
    console.error('Error fetching feed:', err);
    res.status(500).json({ error: 'Failed to load feed.' });
  }
});

// POST /api/reviews — Submit anonymous review
router.post('/', submitLimiter, honeypot, async (req, res) => {
  try {
    const {
      companyName,
      location,
      jobTitle,
      salaryPayment,
      hmoBenefits,
      roleAccuracy,
      salaryRange,
      note = '',
    } = req.body;

    if (!companyName?.trim() || !jobTitle?.trim()) {
      return res.status(400).json({ error: 'Company name and job title are required.' });
    }
    if (!LOCATIONS.includes(location)) {
      return res.status(400).json({ error: 'Invalid location selected.' });
    }
    if (!SALARY_PAYMENT_OPTIONS.includes(salaryPayment)) {
      return res.status(400).json({ error: 'Invalid salary payment option.' });
    }
    if (!HMO_OPTIONS.includes(hmoBenefits)) {
      return res.status(400).json({ error: 'Invalid HMO option.' });
    }
    if (!ROLE_ACCURACY_OPTIONS.includes(roleAccuracy)) {
      return res.status(400).json({ error: 'Invalid role accuracy option.' });
    }
    if (!SALARY_RANGE_OPTIONS.includes(salaryRange)) {
      return res.status(400).json({ error: 'Invalid salary range option.' });
    }

    const cleanName = companyName.trim().slice(0, 100);
    const cleanTitle = jobTitle.trim().slice(0, 80);
    const cleanNote = note.trim().slice(0, 500);
    const companySlug = slugify(cleanName);

    if (!companySlug) {
      return res.status(400).json({ error: 'Please enter a valid company name.' });
    }

    // Create company document if it does not exist yet
    const companyRef = db.collection('companies').doc(companySlug);
    const companySnap = await companyRef.get();

    if (!companySnap.exists) {
      await companyRef.set({
        name: cleanName,
        slug: companySlug,
        location,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        stats: {
          totalReviews: 0,
          paysOnTimePct: 0,
          topHmoStatus: 'N/A',
        },
      });
    }

    // Save the anonymous review
    const reviewRef = await db.collection('reviews').add({
      companySlug,
      location,
      jobTitle: cleanTitle,
      salaryPayment,
      hmoBenefits,
      roleAccuracy,
      salaryRange,
      note: cleanNote,
      upvotes: 0,
      commentCount: 0,
      reportCount: 0,
      isHidden: false,
      createdAt: FieldValue.serverTimestamp(),
    });

    await recalculateCompanyStats(companySlug);

    res.status(201).json({
      id: reviewRef.id,
      companySlug,
      message: 'Review submitted anonymously.',
    });
  } catch (err) {
    console.error('Error submitting review:', err);
    res.status(500).json({ error: 'Failed to submit review.' });
  }
});

// POST /api/reviews/:id/upvote — Anonymous "Same Experience" reaction
router.post('/:id/upvote', async (req, res) => {
  try {
    const reviewRef = db.collection('reviews').doc(req.params.id);
    const snap = await reviewRef.get();

    if (!snap.exists || snap.data().isHidden) {
      return res.status(404).json({ error: 'Review not found.' });
    }

    await reviewRef.update({
      upvotes: FieldValue.increment(1),
    });

    const currentUpvotes = snap.data().upvotes || 0;
    res.json({ upvotes: currentUpvotes + 1 });
  } catch (err) {
    console.error('Error upvoting review:', err);
    res.status(500).json({ error: 'Failed to upvote review.' });
  }
});

// POST /api/reviews/:id/report — Report review (auto-hides at threshold)
router.post('/:id/report', reportLimiter, async (req, res) => {
  try {
    const reviewRef = db.collection('reviews').doc(req.params.id);
    const snap = await reviewRef.get();

    if (!snap.exists) {
      return res.status(404).json({ error: 'Review not found.' });
    }

    const data = snap.data();
    const newCount = (data.reportCount || 0) + 1;
    const shouldHide = newCount >= REPORT_HIDE_THRESHOLD;

    await reviewRef.update({
      reportCount: FieldValue.increment(1),
      ...(shouldHide ? { isHidden: true } : {}),
    });

    if (shouldHide && !data.isHidden) {
      await recalculateCompanyStats(data.companySlug);
    }

    res.json({ reported: true, isHidden: shouldHide });
  } catch (err) {
    console.error('Error reporting review:', err);
    res.status(500).json({ error: 'Failed to report review.' });
  }
});

module.exports = router;