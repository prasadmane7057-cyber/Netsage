const cases = require('./seedCases.json');

module.exports = (adminId) => {
  return cases.map((c) => ({
    ...c,
    created_by: adminId,
    is_seed: true,
  }));
};
