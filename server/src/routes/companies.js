const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const { buildScorecard } = require('../utils/recalculateStats');

// GET /api/companies?search=paystack
router.get('/', async (req, res) => {
  try {
    const search = (req.query.search || '').trim().toLowerCase();
    const snapshot = await db
      .collection('companies')
      .orderBy('lastReviewedAt', 'desc')
      .limit(50)
      .get();

    let companies = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      lastReviewedAt: doc.data().lastReviewedAt?.toDate?.() || null,
    }));

    if (search) {
      companies = companies.filter((c) => c.normalizedName.includes(search));
    }

    res.json(companies);
  } catch (err) {
    console.error('Error fetching companies:', err);
    res.status(500).json({ error: 'Failed to load companies.' });
  }
});

// GET /api/companies/:slug
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const companyDoc = await db.collection('companies').doc(slug).get();

    if (!companyDoc.exists) {
      return res.status(404).json({ error: 'Company not found.' });
    }

    const reviewsSnap = await db
      .collection('reviews')
      .where('companySlug', '==', slug)
      .get();

    const reviews = reviewsSnap.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
      }))
      .filter((r) => !r.isHidden)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const scorecard = buildScorecard(reviews);

    res.json({
      company: { id: companyDoc.id, ...companyDoc.data() },
      scorecard,
      reviews,
    });
  } catch (err) {
    console.error('Error fetching company profile:', err);
    res.status(500).json({ error: 'Failed to load company profile.' });
  }
});

module.exports = router;