const { diagnoseCase } = require('../services/aiService');
const { executeRuleChecker } = require('../services/ruleCheckerService');
const storageService = require('../services/storageService');

// @desc    Run Deterministic Rule Checker
// @route   POST /api/diagnostics/run-rule-checker
// @access  Private
const runRuleChecker = async (req, res) => {
  try {
    const { show_outputs, symptom, topology_notes } = req.body;

    if (!show_outputs) {
      return res.status(400).json({
        success: false,
        message: 'Show-command outputs are required to run the deterministic rule checker.',
      });
    }

    const result = await executeRuleChecker(show_outputs, symptom || '', topology_notes || '');

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Rule Checker Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error executing rule checker',
    });
  }
};

// @desc    Run NetSage AI Diagnosis
// @route   POST /api/diagnostics/run-ai
// @access  Private
const runAiDiagnosis = async (req, res) => {
  try {
    const { symptom, topology_notes, show_outputs, case_id } = req.body;

    if (!show_outputs) {
      return res.status(400).json({
        success: false,
        message: 'Show-command outputs are required for AI diagnosis.',
      });
    }

    const diagnosis = await diagnoseCase(symptom || '', topology_notes || '', show_outputs);

    let savedRecord = null;
    if (case_id) {
      savedRecord = await storageService.createDiagnosis({
        case_id,
        run_by: req.user._id,
        engine_used: diagnosis.engine_used || 'heuristic-assistant',
        root_cause: diagnosis.root_cause,
        osi_layer: diagnosis.osi_layer,
        confidence_score: diagnosis.confidence_score,
        evidence_quotes: diagnosis.evidence_quotes,
        next_verification_commands: diagnosis.next_verification_commands,
        remediation_steps: diagnosis.remediation_steps,
        potential_side_effects: diagnosis.potential_side_effects,
        raw_ai_response: diagnosis.raw_ai_response,
        rule_checker_output: diagnosis.rule_checker_output,
        review_status: 'pending',
      });
    }

    res.status(200).json({
      success: true,
      data: savedRecord || diagnosis,
    });
  } catch (error) {
    console.error('AI Diagnosis Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error running AI diagnosis',
    });
  }
};

// @desc    Run Combined Hybrid Diagnosis & Persist Record
// @route   POST /api/diagnostics/run-hybrid
// @access  Private
const runHybridDiagnosis = async (req, res) => {
  try {
    const { case_id } = req.body;

    if (!case_id) {
      return res.status(400).json({
        success: false,
        message: 'case_id is required for hybrid diagnosis run.',
      });
    }

    const targetCase = await storageService.getCaseById(case_id);
    if (!targetCase) {
      return res.status(404).json({
        success: false,
        message: `Case with id '${case_id}' not found.`,
      });
    }

    const diagResult = await diagnoseCase(targetCase.symptom, targetCase.topology_notes, targetCase.show_outputs);

    const savedRecord = await storageService.createDiagnosis({
      case_id: targetCase._id,
      run_by: req.user._id,
      engine_used: diagResult.engine_used || 'hybrid-engine',
      root_cause: diagResult.root_cause,
      osi_layer: diagResult.osi_layer,
      confidence_score: diagResult.confidence_score,
      evidence_quotes: diagResult.evidence_quotes,
      next_verification_commands: diagResult.next_verification_commands,
      remediation_steps: diagResult.remediation_steps,
      potential_side_effects: diagResult.potential_side_effects,
      raw_ai_response: diagResult.raw_ai_response,
      rule_checker_output: diagResult.rule_checker_output,
      review_status: 'pending',
    });

    res.status(200).json({
      success: true,
      message: 'Hybrid diagnostic analysis completed. Case is PENDING human review.',
      data: savedRecord,
    });
  } catch (error) {
    console.error('Hybrid Diagnosis Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error executing hybrid diagnosis',
    });
  }
};

// @desc    Get all diagnostic runs for a specific case
// @route   GET /api/diagnostics/case/:caseId
// @access  Private
const getDiagnosesForCase = async (req, res) => {
  try {
    const records = await storageService.getDiagnosesByCaseId(req.params.caseId);
    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching case diagnoses',
    });
  }
};

// @desc    Get single diagnosis by ID
// @route   GET /api/diagnostics/:id
// @access  Private
const getDiagnosisById = async (req, res) => {
  try {
    const record = await storageService.getDiagnosisById(req.params.id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Diagnosis record not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching diagnosis',
    });
  }
};

module.exports = {
  runRuleChecker,
  runAiDiagnosis,
  runHybridDiagnosis,
  getDiagnosesForCase,
  getDiagnosisById,
};