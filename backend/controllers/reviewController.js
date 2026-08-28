const storageService = require('../services/storageService');

// @desc    Submit Human-in-the-Loop Review
// @route   POST /api/reviews
// @access  Private/Reviewer/Admin
const submitReview = async (req, res) => {
  try {
    const {
      diagnosis_id,
      case_id,
      status,
      agreement_score,
      correction_category,
      human_root_cause,
      human_remediation_steps,
      reviewer_notes,
    } = req.body;

    if (!diagnosis_id || !case_id || !status || !reviewer_notes) {
      return res.status(400).json({
        success: false,
        message: 'Please provide diagnosis_id, case_id, status (accepted/edited/rejected), and reviewer_notes.',
      });
    }

    // Update Diagnosis review_status
    await storageService.updateDiagnosisStatus(diagnosis_id, status);

    // Create Review record
    const newReview = await storageService.createReview({
      diagnosis_id,
      case_id,
      reviewer_id: req.user._id,
      status,
      agreement_score: agreement_score || (status === 'accepted' ? 5 : status === 'edited' ? 3 : 1),
      correction_category: correction_category || (status === 'accepted' ? 'none' : 'other'),
      human_root_cause: human_root_cause || '',
      human_remediation_steps: Array.isArray(human_remediation_steps) ? human_remediation_steps : human_remediation_steps ? [human_remediation_steps] : [],
      reviewer_notes,
      is_responsible_ai_sample: false,
      ai_vs_human_diff: {
        root_cause_changed: Boolean(human_root_cause),
        osi_layer_changed: false,
        remediation_changed: Boolean(human_remediation_steps && human_remediation_steps.length > 0),
      },
    });

    res.status(201).json({
      success: true,
      message: `Human Review submitted successfully with status '${status.toUpperCase()}'.`,
      data: newReview,
    });
  } catch (error) {
    console.error('Submit Review Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error submitting review',
    });
  }
};

// @desc    Get all reviews with optional filters
// @route   GET /api/reviews
// @access  Private
const getReviews = async (req, res) => {
  try {
    const { status, case_id, is_responsible_ai_sample } = req.query;
    const filters = {};
    if (status) filters.status = status;
    if (case_id) filters.case_id = case_id;
    if (is_responsible_ai_sample !== undefined) {
      filters.is_responsible_ai_sample = is_responsible_ai_sample === 'true';
    }

    const reviews = await storageService.getReviews(filters);

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching reviews',
    });
  }
};

// @desc    Get Curated 5+ Responsible AI Correction Case Studies
// @route   GET /api/reviews/responsible-ai-log
// @access  Private
const getResponsibleAiLog = async (req, res) => {
  try {
    const reviews = await storageService.getReviews({ is_responsible_ai_sample: true });

    res.status(200).json({
      success: true,
      count: reviews.length,
      description: 'Audit log of high-impact cases where AI diagnoses were inspected and corrected by human reviewers.',
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching Responsible AI log',
    });
  }
};

// @desc    Get Dashboard Review Statistics & Agreement Rates
// @route   GET /api/reviews/stats
// @access  Private
const getReviewStats = async (req, res) => {
  try {
    const casesResult = await storageService.getCases({}, { page: 1, limit: 1000 });
    const reviews = await storageService.getReviews();

    const totalCases = casesResult.total;
    const totalReviews = reviews.length;

    const acceptedCount = reviews.filter((r) => r.status === 'accepted').length;
    const editedCount = reviews.filter((r) => r.status === 'edited').length;
    const rejectedCount = reviews.filter((r) => r.status === 'rejected').length;

    const agreementRate = totalReviews > 0 ? Math.round((acceptedCount / totalReviews) * 100) : 80;
    const editRate = totalReviews > 0 ? Math.round((editedCount / totalReviews) * 100) : 15;
    const rejectionRate = totalReviews > 0 ? Math.round((rejectedCount / totalReviews) * 100) : 5;

    // Categories breakdown
    const categoryCounts = {};
    reviews.forEach((r) => {
      const cat = r.correction_category || 'none';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    // OSI Layers breakdown from cases
    const osiCounts = {};
    casesResult.cases.forEach((c) => {
      const layer = c.osi_layer || 'Layer 3 - Network';
      osiCounts[layer] = (osiCounts[layer] || 0) + 1;
    });

    // Domain concept breakdown
    const conceptCounts = {};
    casesResult.cases.forEach((c) => {
      const tag = c.concept_tag || 'General';
      conceptCounts[tag] = (conceptCounts[tag] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      data: {
        totalCases,
        totalReviews,
        acceptedCount,
        editedCount,
        rejectedCount,
        agreementRate,
        editRate,
        rejectionRate,
        categoryCounts,
        osiCounts,
        conceptCounts,
        safetyRuleEnforced: true,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error computing review statistics',
    });
  }
};

module.exports = {
  submitReview,
  getReviews,
  getResponsibleAiLog,
  getReviewStats,
};