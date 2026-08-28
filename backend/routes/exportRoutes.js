const express = require('express');
const router = express.Router();
const {
  exportCasesCsv,
  exportPrompts,
  exportRuleChecker,
  exportResponsibleAiReport,
} = require('../controllers/exportController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/cases-csv', exportCasesCsv);
router.get('/prompts', exportPrompts);
router.get('/rule-checker-script', exportRuleChecker);
router.get('/audit-report', exportResponsibleAiReport);

module.exports = router;