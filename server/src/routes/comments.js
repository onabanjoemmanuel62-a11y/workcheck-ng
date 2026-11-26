const express = require('express');
const router = express.Router();
const { db, FieldValue } = require('../config/firebase');
const { submitLimiter, reportLimiter } = require('../middleware/rateLimiter');
const honeypot = require('../middleware/honeypot');
const { REPORT_HIDE_THRESHOLD } = require('../utils/constants');

// GET /api/comments/:reviewId
router.get('/:reviewId', async (req, res) => {
  try {
    const snap = await db
      .collection('comments')
      .where('reviewId', '==', req.params.reviewId)
      .get();

    const comments = snap.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
      }))
      .filter((c) => !c.isHidden)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    res.json(comments);
  } catch (err) {
    console.error('Error fetching comments:', err);
    res.status(500).json({ error: 'Failed to load comments.' });
  }
});

// POST /api/comments/:reviewId
router.post('/:reviewId', submitLimiter, honeypot, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { body } = req.body;

    if (!body || !body.trim() || body.trim().length > 400) {
      return res.status(400).json({ error: 'Comment must be between 1 and 400 characters.' });
    }

    const reviewRef = db.collection('reviews').doc(reviewId);
    const reviewSnap = await reviewRef.get();
    if (!reviewSnap.exists || reviewSnap.data().isHidden) {
      return res.status(404).json({ error: 'Review not found.' });
    }

    const anonLabel = `Anon #${Math.floor(1000 + Math.random() * 9000)}`;

    const commentRef = await db.collection('comments').add({
      reviewId,
      anonLabel,
      body: body.trim(),
      reportCount: 0,
      isHidden: false,
      createdAt: FieldValue.serverTimestamp(),
    });

    await reviewRef.update({
      commentCount: FieldValue.increment(1),
    });

    res.status(201).json({
      id: commentRef.id,
      reviewId,
      anonLabel,
      body: body.trim(),
      createdAt: new Date(),
    });
  } catch (err) {
    console.error('Error posting comment:', err);
    res.status(500).json({ error: 'Failed to post comment.' });
  }
});

// POST /api/comments/:id/report
router.post('/:id/report', reportLimiter, async (req, res) => {
  try {
    const commentRef = db.collection('comments').doc(req.params.id);
    const doc = await commentRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Comment not found.' });
    }

    const data = doc.data();
    const newCount = (data.reportCount || 0) + 1;
    const shouldHide = newCount >= REPORT_HIDE_THRESHOLD;

    await commentRef.update({
      reportCount: newCount,
      isHidden: shouldHide || data.isHidden,
    });

    res.json({ message: 'Report recorded.', hidden: shouldHide });
  } catch (err) {
    console.error('Error reporting comment:', err);
    res.status(500).json({ error: 'Failed to report comment.' });
  }
});

module.exports = router;