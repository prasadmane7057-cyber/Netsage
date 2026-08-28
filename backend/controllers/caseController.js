const storageService = require('../services/storageService');

// @desc    Get all troubleshooting cases with filtering & pagination
// @route   GET /api/cases
// @access  Private
const getCases = async (req, res) => {
  try {
    const { osi_layer, concept_tag, severity, difficulty, search, page = 1, limit = 50 } = req.query;

    const result = await storageService.getCases(
      { osi_layer, concept_tag, severity, difficulty, search },
      { page: parseInt(page, 10), limit: parseInt(limit, 10) }
    );

    res.status(200).json({
      success: true,
      count: result.cases.length,
      total: result.total,
      page: result.page,
      pages: result.pages,
      data: result.cases,
    });
  } catch (error) {
    console.error('Get Cases Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching cases',
    });
  }
};

// @desc    Get single case by ID or case_id
// @route   GET /api/cases/:id
// @access  Private
const getCaseById = async (req, res) => {
  try {
    const foundCase = await storageService.getCaseById(req.params.id);

    if (!foundCase) {
      return res.status(404).json({
        success: false,
        message: `Case not found with identifier '${req.params.id}'`,
      });
    }

    // Also get previous diagnoses for this case if available
    const diagnoses = await storageService.getDiagnosesByCaseId(foundCase._id);

    res.status(200).json({
      success: true,
      data: foundCase,
      diagnoses,
    });
  } catch (error) {
    console.error('Get Case By ID Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching case details',
    });
  }
};

// @desc    Create new troubleshooting case
// @route   POST /api/cases
// @access  Private/Reviewer/Admin
const createCase = async (req, res) => {
  try {
    const {
      case_id,
      title,
      symptom,
      topology_notes,
      devices_involved,
      show_outputs,
      expected_fault,
      osi_layer,
      concept_tag,
      severity,
      difficulty,
    } = req.body;

    if (!case_id || !title || !symptom || !show_outputs || !expected_fault || !osi_layer || !concept_tag) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (case_id, title, symptom, show_outputs, expected_fault, osi_layer, concept_tag).',
      });
    }

    const existing = await storageService.getCaseById(case_id);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `A case with Case ID '${case_id}' already exists.`,
      });
    }

    const newCase = await storageService.createCase({
      case_id,
      title,
      symptom,
      topology_notes: topology_notes || 'Lab topology notes not provided.',
      devices_involved: Array.isArray(devices_involved) ? devices_involved : devices_involved ? [devices_involved] : [],
      show_outputs,
      expected_fault,
      osi_layer,
      concept_tag,
      severity: severity || 'Major',
      difficulty: difficulty || 'Intermediate',
      created_by: req.user._id,
      is_seed: false,
    });

    res.status(201).json({
      success: true,
      message: 'New troubleshooting case created successfully',
      data: newCase,
    });
  } catch (error) {
    console.error('Create Case Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating case',
    });
  }
};

// @desc    Update case
// @route   PUT /api/cases/:id
// @access  Private/Admin
const updateCase = async (req, res) => {
  try {
    const updated = await storageService.updateCase(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Case not found with identifier '${req.params.id}'`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Case updated successfully',
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating case',
    });
  }
};

// @desc    Delete case
// @route   DELETE /api/cases/:id
// @access  Private/Admin
const deleteCase = async (req, res) => {
  try {
    const removed = await storageService.deleteCase(req.params.id);
    if (!removed) {
      return res.status(404).json({
        success: false,
        message: `Case not found with identifier '${req.params.id}'`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Case deleted successfully',
      data: removed,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error deleting case',
    });
  }
};

// @desc    Re-seed default cases
// @route   POST /api/cases/seed
// @access  Private/Admin
const seedCases = async (req, res) => {
  try {
    const seedData = require('../data/seedCases')(req.user._id);
    const seeded = await storageService.insertManyCases(seedData);

    res.status(200).json({
      success: true,
      message: `Successfully seeded ${seeded.length} cases`,
      count: seeded.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error seeding cases',
    });
  }
};

module.exports = {
  getCases,
  getCaseById,
  createCase,
  updateCase,
  deleteCase,
  seedCases,
};