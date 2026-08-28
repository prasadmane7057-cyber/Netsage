const storageService = require('./storageService');
const bcrypt = require('bcryptjs');

const seedInitialData = async () => {
  try {
    console.log('[Seed Service] Checking initial database state...');

    // 1. Seed Users
    const existingUsers = await storageService.getAllUsers();
    let adminUser = null;
    let reviewerUser = null;
    let studentUser = null;

    if (existingUsers.length === 0) {
      console.log('[Seed Service] Seeding default demo user accounts...');
      adminUser = await storageService.createUser({
        name: 'Alex Mercer (Admin)',
        email: 'admin@netsage.ai',
        password: 'Admin@123',
        role: 'admin',
        designation: 'Principal Network Architect & System Admin',
      });

      reviewerUser = await storageService.createUser({
        name: 'Sarah Chen (Senior Reviewer)',
        email: 'reviewer@netsage.ai',
        password: 'Reviewer@123',
        role: 'reviewer',
        designation: 'Lead CCIE/CCNP Network Reviewer',
      });

      studentUser = await storageService.createUser({
        name: 'Jordan Lee (Student)',
        email: 'student@netsage.ai',
        password: 'Student@123',
        role: 'user',
        designation: 'Junior Network Engineer Trainee',
      });
      console.log('[Seed Service] 3 Demo users created (admin@netsage.ai, reviewer@netsage.ai, student@netsage.ai)');
    } else {
      adminUser = existingUsers.find((u) => u.role === 'admin') || existingUsers[0];
      reviewerUser = existingUsers.find((u) => u.role === 'reviewer') || existingUsers[0];
      studentUser = existingUsers.find((u) => u.role === 'user') || existingUsers[0];
    }

    // 2. Seed 30+ Troubleshooting Cases
    const currentCases = await storageService.getCases({}, { page: 1, limit: 10 });
    if (currentCases.total === 0) {
      console.log('[Seed Service] Seeding 32 realistic Cisco Packet Tracer troubleshooting lab cases...');
      const casesData = require('../data/seedCases')(adminUser._id);
      await storageService.insertManyCases(casesData);
      console.log(`[Seed Service] Successfully seeded ${casesData.length} troubleshooting lab cases!`);
    }

    // 3. Seed 5+ Responsible AI Correction Studies
    const currentReviews = await storageService.getReviews();
    if (currentReviews.length === 0) {
      console.log('[Seed Service] Seeding Responsible AI review audit logs & 5+ AI correction case studies...');
      const reviewsData = require('../data/seedReviews')(reviewerUser._id, adminUser._id);
      await storageService.insertManyReviews(reviewsData);
      console.log(`[Seed Service] Successfully seeded ${reviewsData.length} Responsible AI audit logs!`);
    }

    console.log('[Seed Service] Database seeding check completed.');
  } catch (err) {
    console.error('[Seed Service Error]:', err.message);
  }
};

module.exports = { seedInitialData };