const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
  {
    diagnosis_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Diagnosis',
      required: [true, 'Diagnosis reference is required'],
    },
    case_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: [true, 'Case reference is required'],
    },
    reviewer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewer reference is required'],
    },
    status: {
      type: String,
      enum: ['accepted', 'edited', 'rejected'],
      required: [true, 'Review status (accepted/edited/rejected) is required'],
    },
    agreement_score: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    correction_category: {
      type: String,
      enum: [
        'none',
        'wrong_osi_layer',
        'missed_acl',
        'wrong_subnet_mask',
        'hallucinated_fault',
        'syntax_error',
        'incomplete_fix',
        'other',
      ],
      default: 'none',
    },
    human_root_cause: {
      type: String,
      default: '',
    },
    human_remediation_steps: {
      type: [String],
      default: [],
    },
    reviewer_notes: {
      type: String,
      required: [true, 'Reviewer notes explaining rationale are required'],
    },
    is_responsible_ai_sample: {
      type: Boolean,
      default: false,
    },
    ai_vs_human_diff: {
      root_cause_changed: { type: Boolean, default: false },
      osi_layer_changed: { type: Boolean, default: false },
      remediation_changed: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Review', ReviewSchema);