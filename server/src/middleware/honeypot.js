function honeypot(req, res, next) {
  if (req.body && req.body.website && req.body.website.trim() !== '') {
    // Silently pretend it succeeded so bots don't retry
    return res.status(201).json({ message: 'Submitted successfully.' });
  }
  next();
}

module.exports = honeypot;