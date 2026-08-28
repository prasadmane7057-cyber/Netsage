const mongoose = require('mongoose');

const CaseSchema = new mongoose.Schema(
  {
    case_id: {
      type: String,
      required: [true, 'Case ID is required'],
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Case title is required'],
      trim: true,
    },
    symptom: {
      type: String,
      required: [true, 'Symptom description is required'],
      trim: true,
    },
    topology_notes: {
      type: String,
      required: [true, 'Topology notes are required'],
      trim: true,
    },
    devices_involved: {
      type: [String],
      default: [],
    },
    show_outputs: {
      type: String,
      required: [true, 'Show-command outputs are required'],
    },
    expected_fault: {
      type: String,
      required: [true, 'Expected fault is required'],
    },
    osi_layer: {
      type: String,
      required: [true, 'OSI Layer is required'],
      enum: [
        'Layer 1 - Physical',
        'Layer 2 - Data Link',
        'Layer 3 - Network',
        'Layer 4 - Transport',
        'Layer 5 - Session',
        'Layer 6 - Presentation',
        'Layer 7 - Application',
      ],
    },
    concept_tag: {
      type: String,
      required: [true, 'Concept tag is required'],
      enum: [
        'VLAN',
        'Default Gateway',
        'DHCP',
        'DNS',
        'Routing OSPF',
        'Static Routing',
        'ACL',
        'NAT/PAT',
        'Wireless/Guest Isolation',
        'Physical/Duplex',
        'Port Security',
        'STP',
        'FHRP/HSRP',
      ],
    },
    severity: {
      type: String,
      enum: ['Critical', 'Major', 'Minor', 'Info'],
      default: 'Major',
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    is_seed: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Case', CaseSchema);