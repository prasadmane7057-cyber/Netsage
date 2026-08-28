const express = require('express');
const router = express.Router();
const {
  submitReview,
  getReviews,
  getResponsibleAiLog,
  getReviewStats,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.post('/', authorize('admin', 'reviewer'), submitReview);
router.get('/', getReviews);
router.get('/responsible-ai-log', getResponsibleAiLog);
router.get('/stats', getReviewStats);

module.exports = router;