const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial DB template
const defaultData = {
  users: [],
  cases: [],
  diagnoses: [],
  reviews: [],
};

const getLocalData = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf8');
    return JSON.parse(JSON.stringify(defaultData));
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return JSON.parse(JSON.stringify(defaultData));
  }
};

const saveLocalData = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
};

const isMongooseConnected = () => {
  return mongoose.connection.readyState === 1;
};

// Generic Repository
const storageService = {
  isMongooseConnected,
  getLocalData,
  saveLocalData,

  // USERS
  async findUserByEmail(email, includePassword = false) {
    if (isMongooseConnected()) {
      const User = mongoose.model('User');
      let query = User.findOne({ email: email.toLowerCase() });
      if (includePassword) query = query.select('+password');
      return await query.exec();
    }
    const db = getLocalData();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return null;
    const clone = { ...user };
    if (!includePassword) delete clone.password;
    // Add matchPassword helper
    clone.matchPassword = async function (enteredPassword) {
      return await bcrypt.compare(enteredPassword, user.password);
    };
    return clone;
  },

  async findUserById(id) {
    if (isMongooseConnected()) {
      const User = mongoose.model('User');
      return await User.findById(id).select('-password');
    }
    const db = getLocalData();
    const user = db.users.find((u) => String(u._id) === String(id));
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  },

  async createUser(userData) {
    if (isMongooseConnected()) {
      const User = mongoose.model('User');
      const user = new User(userData);
      return await user.save();
    }
    const db = getLocalData();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    const newUser = {
      _id: new mongoose.Types.ObjectId().toString(),
      name: userData.name,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      role: userData.role || 'user',
      designation: userData.designation || 'Junior Network Engineer',
      avatar: userData.avatar || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveLocalData(db);
    const { password, ...safeUser } = newUser;
    return safeUser;
  },

  async updateUser(id, updateFields) {
    if (isMongooseConnected()) {
      const User = mongoose.model('User');
      return await User.findByIdAndUpdate(id, updateFields, { new: true }).select('-password');
    }
    const db = getLocalData();
    const index = db.users.findIndex((u) => String(u._id) === String(id));
    if (index === -1) return null;
    if (updateFields.password) {
      const salt = await bcrypt.genSalt(10);
      updateFields.password = await bcrypt.hash(updateFields.password, salt);
    }
    db.users[index] = { ...db.users[index], ...updateFields, updatedAt: new Date().toISOString() };
    saveLocalData(db);
    const { password, ...safeUser } = db.users[index];
    return safeUser;
  },

  async getAllUsers() {
    if (isMongooseConnected()) {
      const User = mongoose.model('User');
      return await User.find().select('-password').sort({ createdAt: -1 });
    }
    const db = getLocalData();
    return db.users.map(({ password, ...u }) => u);
  },

  // CASES
  async getCases(filters = {}, pagination = { page: 1, limit: 50 }) {
    if (isMongooseConnected()) {
      const Case = mongoose.model('Case');
      const query = {};
      if (filters.osi_layer) query.osi_layer = filters.osi_layer;
      if (filters.concept_tag) query.concept_tag = filters.concept_tag;
      if (filters.severity) query.severity = filters.severity;
      if (filters.difficulty) query.difficulty = filters.difficulty;
      if (filters.search) {
        query.$or = [
          { title: { $regex: filters.search, $options: 'i' } },
          { symptom: { $regex: filters.search, $options: 'i' } },
          { case_id: { $regex: filters.search, $options: 'i' } },
        ];
      }
      const count = await Case.countDocuments(query);
      const cases = await Case.find(query)
        .sort({ case_id: 1 })
        .skip((pagination.page - 1) * pagination.limit)
        .limit(pagination.limit)
        .populate('created_by', 'name email role');
      return { total: count, cases, page: pagination.page, pages: Math.ceil(count / pagination.limit) };
    }
    const db = getLocalData();
    let cases = [...(db.cases || [])];

    if (filters.osi_layer) {
      cases = cases.filter((c) => c.osi_layer === filters.osi_layer);
    }
    if (filters.concept_tag) {
      cases = cases.filter((c) => c.concept_tag === filters.concept_tag);
    }
    if (filters.severity) {
      cases = cases.filter((c) => c.severity === filters.severity);
    }
    if (filters.difficulty) {
      cases = cases.filter((c) => c.difficulty === filters.difficulty);
    }
    if (filters.search) {
      const s = filters.search.toLowerCase();
      cases = cases.filter(
        (c) =>
          c.title?.toLowerCase().includes(s) ||
          c.symptom?.toLowerCase().includes(s) ||
          c.case_id?.toLowerCase().includes(s) ||
          c.expected_fault?.toLowerCase().includes(s)
      );
    }

    const total = cases.length;
    const startIndex = (pagination.page - 1) * pagination.limit;
    const paginated = cases.slice(startIndex, startIndex + pagination.limit);

    return {
      total,
      cases: paginated,
      page: pagination.page,
      pages: Math.ceil(total / pagination.limit) || 1,
    };
  },

  async getCaseById(id) {
    if (isMongooseConnected()) {
      const Case = mongoose.model('Case');
      if (mongoose.Types.ObjectId.isValid(id)) {
        return await Case.findById(id).populate('created_by', 'name email role');
      }
      return await Case.findOne({ case_id: id }).populate('created_by', 'name email role');
    }
    const db = getLocalData();
    return db.cases.find((c) => String(c._id) === String(id) || c.case_id === id) || null;
  },

  async createCase(caseData) {
    if (isMongooseConnected()) {
      const Case = mongoose.model('Case');
      const newCase = new Case(caseData);
      return await newCase.save();
    }
    const db = getLocalData();
    const newCase = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...caseData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.cases.push(newCase);
    saveLocalData(db);
    return newCase;
  },

  async updateCase(id, updateData) {
    if (isMongooseConnected()) {
      const Case = mongoose.model('Case');
      return await Case.findByIdAndUpdate(id, updateData, { new: true });
    }
    const db = getLocalData();
    const index = db.cases.findIndex((c) => String(c._id) === String(id) || c.case_id === id);
    if (index === -1) return null;
    db.cases[index] = { ...db.cases[index], ...updateData, updatedAt: new Date().toISOString() };
    saveLocalData(db);
    return db.cases[index];
  },

  async deleteCase(id) {
    if (isMongooseConnected()) {
      const Case = mongoose.model('Case');
      return await Case.findByIdAndDelete(id);
    }
    const db = getLocalData();
    const index = db.cases.findIndex((c) => String(c._id) === String(id) || c.case_id === id);
    if (index === -1) return null;
    const removed = db.cases.splice(index, 1);
    saveLocalData(db);
    return removed[0];
  },

  async insertManyCases(casesArray) {
    if (isMongooseConnected()) {
      const Case = mongoose.model('Case');
      return await Case.insertMany(casesArray);
    }
    const db = getLocalData();
    const formatted = casesArray.map((c) => ({
      _id: c._id || new mongoose.Types.ObjectId().toString(),
      ...c,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    db.cases = formatted;
    saveLocalData(db);
    return formatted;
  },

  // DIAGNOSES
  async createDiagnosis(diagData) {
    if (isMongooseConnected()) {
      const Diagnosis = mongoose.model('Diagnosis');
      const diag = new Diagnosis(diagData);
      return await diag.save();
    }
    const db = getLocalData();
    const newDiag = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...diagData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.diagnoses.push(newDiag);
    saveLocalData(db);
    return newDiag;
  },

  async getDiagnosesByCaseId(caseId) {
    if (isMongooseConnected()) {
      const Diagnosis = mongoose.model('Diagnosis');
      return await Diagnosis.find({ case_id: caseId })
        .sort({ createdAt: -1 })
        .populate('run_by', 'name email role');
    }
    const db = getLocalData();
    return db.diagnoses
      .filter((d) => String(d.case_id) === String(caseId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async getDiagnosisById(id) {
    if (isMongooseConnected()) {
      const Diagnosis = mongoose.model('Diagnosis');
      return await Diagnosis.findById(id).populate('case_id').populate('run_by', 'name email role');
    }
    const db = getLocalData();
    return db.diagnoses.find((d) => String(d._id) === String(id)) || null;
  },

  async updateDiagnosisStatus(id, status) {
    if (isMongooseConnected()) {
      const Diagnosis = mongoose.model('Diagnosis');
      return await Diagnosis.findByIdAndUpdate(id, { review_status: status }, { new: true });
    }
    const db = getLocalData();
    const index = db.diagnoses.findIndex((d) => String(d._id) === String(id));
    if (index === -1) return null;
    db.diagnoses[index].review_status = status;
    db.diagnoses[index].updatedAt = new Date().toISOString();
    saveLocalData(db);
    return db.diagnoses[index];
  },

  // REVIEWS & RESPONSIBLE AI LOG
  async createReview(reviewData) {
    if (isMongooseConnected()) {
      const Review = mongoose.model('Review');
      const rev = new Review(reviewData);
      return await rev.save();
    }
    const db = getLocalData();
    const newReview = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...reviewData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.reviews.push(newReview);
    saveLocalData(db);
    return newReview;
  },

  async getReviews(filters = {}) {
    if (isMongooseConnected()) {
      const Review = mongoose.model('Review');
      const query = {};
      if (filters.status) query.status = filters.status;
      if (filters.case_id) query.case_id = filters.case_id;
      if (filters.is_responsible_ai_sample !== undefined) {
        query.is_responsible_ai_sample = filters.is_responsible_ai_sample;
      }
      return await Review.find(query)
        .sort({ createdAt: -1 })
        .populate('case_id')
        .populate('diagnosis_id')
        .populate('reviewer_id', 'name email role designation');
    }
    const db = getLocalData();
    let revs = [...(db.reviews || [])];
    if (filters.status) revs = revs.filter((r) => r.status === filters.status);
    if (filters.case_id) revs = revs.filter((r) => String(r.case_id) === String(filters.case_id));
    if (filters.is_responsible_ai_sample !== undefined) {
      revs = revs.filter((r) => r.is_responsible_ai_sample === filters.is_responsible_ai_sample);
    }
    return revs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async insertManyReviews(reviewsArray) {
    if (isMongooseConnected()) {
      const Review = mongoose.model('Review');
      return await Review.insertMany(reviewsArray);
    }
    const db = getLocalData();
    const formatted = reviewsArray.map((r) => ({
      _id: r._id || new mongoose.Types.ObjectId().toString(),
      ...r,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    db.reviews = formatted;
    saveLocalData(db);
    return formatted;
  },
};

module.exports = storageService;