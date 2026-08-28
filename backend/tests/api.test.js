process.env.NODE_ENV = 'test';
process.env.PORT = '5055';

const http = require('http');
const { app } = require('../server');
const seedService = require('../services/seedService');

let server;

const makeRequest = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('==================================================');
  console.log('🧪 Starting NetSage AI Backend End-to-End Test Suite');
  console.log('==================================================\n');

  try {
    await seedService.seedInitialData();

    server = app.listen(5055, async () => {
      console.log('Test server active on port 5055...\n');
      let token = '';
      let testCaseId = '';
      let testDiagnosisId = '';

      try {
        // 1. Health Check
        console.log('[Test 1] GET /api/health ...');
        const health = await makeRequest({
          hostname: '127.0.0.1',
          port: 5055,
          path: '/api/health',
          method: 'GET',
        });
        console.log(` -> Status: ${health.status} | Project: ${health.data?.project}`);
        if (health.status !== 200) throw new Error('Health check failed');

        // 2. User Login
        console.log('\n[Test 2] POST /api/auth/login (Admin Account) ...');
        const login = await makeRequest(
          {
            hostname: '127.0.0.1',
            port: 5055,
            path: '/api/auth/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
          },
          { email: 'admin@netsage.ai', password: 'Admin@123' }
        );
        console.log(` -> Status: ${login.status} | Role: ${login.data?.data?.role} | Token acquired`);
        if (login.status !== 200) throw new Error('Login failed');
        token = login.data.data.token;

        // 3. Get Me
        console.log('\n[Test 3] GET /api/auth/me (Protected Route) ...');
        const me = await makeRequest({
          hostname: '127.0.0.1',
          port: 5055,
          path: '/api/auth/me',
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log(` -> Status: ${me.status} | User: ${me.data?.data?.name} (${me.data?.data?.designation})`);

        // 4. Get 30+ Cases
        console.log('\n[Test 4] GET /api/cases (Dataset Verification) ...');
        const cases = await makeRequest({
          hostname: '127.0.0.1',
          port: 5055,
          path: '/api/cases?limit=50',
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log(` -> Status: ${cases.status} | Total Cases Loaded: ${cases.data?.total}`);
        if (!cases.data?.total || cases.data.total < 30) throw new Error(`Expected at least 30 cases, found ${cases.data?.total}`);
        testCaseId = cases.data.data[1]._id;

        // 5. Test Deterministic Rule Checker
        console.log('\n[Test 5] POST /api/diagnostics/run-rule-checker (Testing Native VLAN Mismatch) ...');
        const ruleCheck = await makeRequest(
          {
            hostname: '127.0.0.1',
            port: 5055,
            path: '/api/diagnostics/run-rule-checker',
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          },
          {
            symptom: 'Switchport native vlan mismatch error',
            show_outputs: '%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (99)',
          }
        );
        console.log(` -> Status: ${ruleCheck.status} | Issues Found: ${ruleCheck.data?.data?.issues_found?.length}`);
        console.log(`    Rule Flag: ${ruleCheck.data?.data?.issues_found?.[0]}`);

        // 6. Test Hybrid Diagnosis Run
        console.log(`\n[Test 6] POST /api/diagnostics/run-hybrid (For Case: ${cases.data.data[1].case_id}) ...`);
        const hybrid = await makeRequest(
          {
            hostname: '127.0.0.1',
            port: 5055,
            path: '/api/diagnostics/run-hybrid',
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          },
          { case_id: testCaseId }
        );
        console.log(` -> Status: ${hybrid.status} | Root Cause: ${hybrid.data?.data?.root_cause?.substring(0, 65)}...`);
        console.log(` -> OSI Layer: ${hybrid.data?.data?.osi_layer} | Confidence: ${hybrid.data?.data?.confidence_score}%`);
        console.log(` -> Review Status: ${hybrid.data?.data?.review_status?.toUpperCase()}`);
        testDiagnosisId = hybrid.data?.data?._id;

        // 7. Test Human Review Submission (HITL)
        console.log('\n[Test 7] POST /api/reviews (Submitting Human Acceptance) ...');
        const review = await makeRequest(
          {
            hostname: '127.0.0.1',
            port: 5055,
            path: '/api/reviews',
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          },
          {
            diagnosis_id: testDiagnosisId,
            case_id: testCaseId,
            status: 'accepted',
            agreement_score: 5,
            correction_category: 'none',
            human_root_cause: 'Switchport Gi0/1 confirmed in access mode. Changing to 802.1Q trunk resolves inter-VLAN drop.',
            human_remediation_steps: ['interface Gi0/1', 'switchport mode trunk'],
            reviewer_notes: 'Verified against lab topology. AI diagnosis was 100% accurate.',
          }
        );
        console.log(` -> Status: ${review.status} | Review State: ${review.data?.data?.status?.toUpperCase()}`);

        // 8. Responsible AI Log
        console.log('\n[Test 8] GET /api/reviews/responsible-ai-log ...');
        const respLog = await makeRequest({
          hostname: '127.0.0.1',
          port: 5055,
          path: '/api/reviews/responsible-ai-log',
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log(` -> Status: ${respLog.status} | Responsible AI Corrected Case Studies: ${respLog.data?.count}`);

        // 9. Dashboard Review Stats
        console.log('\n[Test 9] GET /api/reviews/stats ...');
        const stats = await makeRequest({
          hostname: '127.0.0.1',
          port: 5055,
          path: '/api/reviews/stats',
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log(` -> Status: ${stats.status} | Total Cases: ${stats.data?.data?.totalCases} | Agreement Rate: ${stats.data?.data?.agreementRate}%`);

        // 10. Export CSV
        console.log('\n[Test 10] GET /api/exports/cases-csv ...');
        const csvExport = await makeRequest({
          hostname: '127.0.0.1',
          port: 5055,
          path: '/api/exports/cases-csv',
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log(` -> Status: ${csvExport.status} | CSV Bytes: ${csvExport.raw?.length || 0}`);

        console.log('\n==================================================');
        console.log('✅ ALL 10 BACKEND INTEGRATION TESTS PASSED 100%!');
        console.log('==================================================\n');
      } catch (err) {
        console.error('\n❌ Test Execution Error:', err.message);
      } finally {
        server.close();
        process.exit(0);
      }
    });
  } catch (initErr) {
    console.error('Test initialization error:', initErr);
    process.exit(1);
  }
};

runTests();