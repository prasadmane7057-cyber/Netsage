const express = require('express');
const router = express.Router();
const {
  runRuleChecker,
  runAiDiagnosis,
  runHybridDiagnosis,
  getDiagnosesForCase,
  getDiagnosisById,
} = require('../controllers/diagController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/run-rule-checker', runRuleChecker);
router.post('/run-ai', runAiDiagnosis);
router.post('/run-hybrid', runHybridDiagnosis);
router.get('/case/:caseId', getDiagnosesForCase);
router.get('/:id', getDiagnosisById);

module.exports = router;