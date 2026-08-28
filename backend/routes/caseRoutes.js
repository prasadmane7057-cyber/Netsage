const express = require('express');
const router = express.Router();
const {
  getCases,
  getCaseById,
  createCase,
  updateCase,
  deleteCase,
  seedCases,
} = require('../controllers/caseController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All case routes require authentication
router.use(protect);

router.route('/')
  .get(getCases)
  .post(authorize('admin', 'reviewer'), createCase);

router.post('/seed', authorize('admin'), seedCases);

router.route('/:id')
  .get(getCaseById)
  .put(authorize('admin'), updateCase)
  .delete(authorize('admin'), deleteCase);

module.exports = router;