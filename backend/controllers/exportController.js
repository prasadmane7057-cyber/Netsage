const storageService = require('../services/storageService');
const fs = require('fs');
const path = require('path');

// Helper to escape CSV fields
const escapeCsv = (text = '') => {
  if (text === null || text === undefined) return '""';
  const str = String(text).replace(/"/g, '""');
  return `"${str}"`;
};

// @desc    Export cases.csv deliverable
// @route   GET /api/exports/cases-csv
// @access  Private
const exportCasesCsv = async (req, res) => {
  try {
    const result = await storageService.getCases({}, { page: 1, limit: 1000 });
    const cases = result.cases;

    const headers = [
      'Case ID',
      'Title',
      'Symptom',
      'Topology Notes',
      'Devices Involved',
      'Show Outputs',
      'Expected Fault',
      'OSI Layer',
      'Concept Tag',
      'Severity',
      'Difficulty',
    ];

    const rows = cases.map((c) => [
      escapeCsv(c.case_id),
      escapeCsv(c.title),
      escapeCsv(c.symptom),
      escapeCsv(c.topology_notes),
      escapeCsv((c.devices_involved || []).join(', ')),
      escapeCsv(c.show_outputs),
      escapeCsv(c.expected_fault),
      escapeCsv(c.osi_layer),
      escapeCsv(c.concept_tag),
      escapeCsv(c.severity),
      escapeCsv(c.difficulty),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="cases.csv"');
    res.status(200).send(csvContent);
  } catch (error) {
    console.error('Export Cases CSV Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error exporting cases CSV',
    });
  }
};

// @desc    Download diagnose_prompt.md
// @route   GET /api/exports/prompts
// @access  Private
const exportPrompts = (req, res) => {
  try {
    const promptPath = path.join(__dirname, '..', '..', 'prompts', 'diagnose_prompt.md');
    if (!fs.existsSync(promptPath)) {
      return res.status(404).json({ success: false, message: 'Prompt file not found' });
    }

    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="diagnose_prompt.md"');
    fs.createReadStream(promptPath).pipe(res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download standalone rule_checker.py script
// @route   GET /api/exports/rule-checker-script
// @access  Private
const exportRuleChecker = (req, res) => {
  try {
    const scriptPath = path.join(__dirname, '..', '..', 'rule_checker', 'rule_checker.py');
    if (!fs.existsSync(scriptPath)) {
      return res.status(404).json({ success: false, message: 'Rule checker script not found' });
    }

    res.setHeader('Content-Type', 'text/x-python; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="rule_checker.py"');
    fs.createReadStream(scriptPath).pipe(res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Export Responsible AI Audit Log as JSON
// @route   GET /api/exports/audit-report
// @access  Private
const exportResponsibleAiReport = async (req, res) => {
  try {
    const reviews = await storageService.getReviews({ is_responsible_ai_sample: true });
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="responsible_ai_audit_report.json"');
    res.status(200).send(JSON.stringify(reviews, null, 2));
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  exportCasesCsv,
  exportPrompts,
  exportRuleChecker,
  exportResponsibleAiReport,
};