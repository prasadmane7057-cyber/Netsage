const mongoose = require('mongoose');

const DiagnosisSchema = new mongoose.Schema(
  {
    case_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: [true, 'Case reference is required'],
    },
    run_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    engine_used: {
      type: String,
      enum: ['gemini-ai', 'hybrid-engine', 'rule-checker', 'heuristic-assistant'],
      default: 'gemini-ai',
    },
    root_cause: {
      type: String,
      required: [true, 'Root cause diagnosis is required'],
      trim: true,
    },
    osi_layer: {
      type: String,
      required: [true, 'OSI layer determination is required'],
    },
    confidence_score: {
      type: Number,
      min: 0,
      max: 100,
      default: 85,
    },
    evidence_quotes: {
      type: [String],
      default: [],
    },
    next_verification_commands: {
      type: [String],
      default: [],
    },
    remediation_steps: {
      type: [String],
      default: [],
    },
    potential_side_effects: {
      type: String,
      default: 'None anticipated if verified on staging/sub-interfaces.',
    },
    raw_ai_response: {
      type: String,
      default: '',
    },
    rule_checker_output: {
      issues_found: { type: [String], default: [] },
      matched_rules: { type: [String], default: [] },
      passed_checks: { type: [String], default: [] },
    },
    review_status: {
      type: String,
      enum: ['pending', 'accepted', 'edited', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Diagnosis', DiagnosisSchema);