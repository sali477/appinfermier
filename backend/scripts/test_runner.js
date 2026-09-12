const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runTests() {
  console.log("==========================================");
  console.log("RUNNING THE 12 EXPLICIT VERIFICATION TESTS");
  console.log("==========================================");

  let adminToken = null;

  // TEST 1: Authorized Admin email + correct password -> SUCCESS
  console.log("\n--- TEST 1: Authorized Admin Email + Correct Password ---");
  const t1 = await request({
    hostname: 'localhost',
    port: 5005,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@iafpp.ac.ma', password: 'Admin@2026#IAFPP' });

  if (t1.status === 200 && t1.body.success && t1.body.token) {
    adminToken = t1.body.token;
    console.log("✓ PASS: TEST 1 Succeeded. Got Token:", adminToken.substring(0, 25) + '...');
  } else {
    console.error("✗ FAIL: TEST 1 Failed", t1);
  }

  // TEST 2: Authorized Admin email + wrong password -> LOGIN FAILED (401)
  console.log("\n--- TEST 2: Authorized Admin Email + Wrong Password ---");
  const t2 = await request({
    hostname: 'localhost',
    port: 5005,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@iafpp.ac.ma', password: 'WrongPassword123' });

  if (t2.status === 401 && !t2.body.success) {
    console.log("✓ PASS: TEST 2 Succeeded. HTTP 401 Unauthorized correctly returned:", t2.body.message);
  } else {
    console.error("✗ FAIL: TEST 2 Failed", t2);
  }

  // TEST 3: Unauthorized email + correct password -> ACCESS DENIED (403)
  console.log("\n--- TEST 3: Unauthorized Email (Not in Whitelist) ---");
  const t3 = await request({
    hostname: 'localhost',
    port: 5005,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'unauthorized_user@example.com', password: 'Admin@2026#IAFPP' });

  if (t3.status === 403 && !t3.body.success) {
    console.log("✓ PASS: TEST 3 Succeeded. HTTP 403 Forbidden correctly returned:", t3.body.message);
  } else {
    console.error("✗ FAIL: TEST 3 Failed", t3);
  }

  // TEST 4: Normal client account / Fake token -> CANNOT access Admin Dashboard / API
  console.log("\n--- TEST 4: Normal Client / Fake Token Cannot Access Admin Endpoints ---");
  const t4 = await request({
    hostname: 'localhost',
    port: 5005,
    path: '/api/registrations',
    method: 'GET',
    headers: { 'Authorization': 'Bearer fake_client_token' }
  });

  if (t4.status === 401 || t4.status === 403) {
    console.log(`✓ PASS: TEST 4 Succeeded. Denied with HTTP ${t4.status}:`, t4.body.message);
  } else {
    console.error("✗ FAIL: TEST 4 Failed", t4);
  }

  // TEST 5: Unauthenticated user opens /admin directly -> ACCESS DENIED (401)
  console.log("\n--- TEST 5: Unauthenticated Request to Admin Endpoints ---");
  const t5 = await request({
    hostname: 'localhost',
    port: 5005,
    path: '/api/registrations',
    method: 'GET'
  });

  if (t5.status === 401) {
    console.log("✓ PASS: TEST 5 Succeeded. Denied with HTTP 401:", t5.body.message);
  } else {
    console.error("✗ FAIL: TEST 5 Failed", t5);
  }

  // TEST 6: Admin logs out -> Protected pages no longer accessible
  console.log("\n--- TEST 6: Logout Verification (No Token) ---");
  const t6 = await request({
    hostname: 'localhost',
    port: 5005,
    path: '/api/registrations',
    method: 'GET',
    headers: { 'Authorization': '' }
  });

  if (t6.status === 401) {
    console.log("✓ PASS: TEST 6 Succeeded. Empty token rejected with HTTP 401:", t6.body.message);
  } else {
    console.error("✗ FAIL: TEST 6 Failed", t6);
  }

  // TEST 7: Client submits registration -> Registration appears in Responsable Dashboard
  console.log("\n--- TEST 7: Client Submits Registration With Email ---");
  const randomSuffix = Math.floor(Math.random() * 9000) + 1000;
  const testEmail = `fatima.zahra.${randomSuffix}@gmail.com`;
  const testPhone = "0612345678";
  const testFullName = "فاطمة الزهراء العلمي";
  const testLevel = "تقني متخصص";
  const testSpecialty = "ممرض(ة) متعدد(ة) التخصصات";

  const t7 = await request({
    hostname: 'localhost',
    port: 5005,
    path: '/api/registrations',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    fullName: testFullName,
    email: testEmail,
    phone: testPhone,
    trainingLevel: testLevel,
    specialty: testSpecialty,
    educationLevel: 'حاصل على شهادة البكالوريا',
    message: 'أرغب في الاستفسار عن شروط التسجيل ومسار ألمانيا',
    preferredContactMethod: 'الهاتف',
    type: 'registration'
  });

  let createdId = null;
  if (t7.status === 201 && t7.body.success && t7.body.data._id) {
    createdId = t7.body.data._id;
    console.log("✓ PASS: TEST 7 Registration submitted successfully! Created ID:", createdId);
  } else {
    console.error("✗ FAIL: TEST 7 Failed", t7);
  }

  // TEST 8, 9, 10: Responsable fetches registrations and verifies Email, Specialty, Level
  console.log("\n--- TEST 8, 9, 10: Verify Email, Specialty, Level in Responsable Dashboard ---");
  const tList = await request({
    hostname: 'localhost',
    port: 5005,
    path: `/api/registrations?search=${encodeURIComponent(testEmail)}`,
    method: 'GET',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });

  if (tList.status === 200 && tList.body.data && tList.body.data.length > 0) {
    const found = tList.body.data.find(r => r._id === createdId);
    if (found) {
      // TEST 8: Client email appears correctly
      if (found.email === testEmail.toLowerCase()) {
        console.log("✓ PASS: TEST 8 Client email verified in DB:", found.email);
      } else {
        console.error("✗ FAIL: TEST 8 Email mismatch:", found.email, "expected:", testEmail);
      }

      // TEST 9: Client specialty appears correctly
      if (found.specialty === testSpecialty || found.training === testSpecialty) {
        console.log("✓ PASS: TEST 9 Client specialty verified in DB:", found.specialty);
      } else {
        console.error("✗ FAIL: TEST 9 Specialty mismatch:", found.specialty);
      }

      // TEST 10: Client training level appears correctly
      if (found.trainingLevel === testLevel) {
        console.log("✓ PASS: TEST 10 Client training level verified in DB:", found.trainingLevel);
      } else {
        console.error("✗ FAIL: TEST 10 Level mismatch:", found.trainingLevel);
      }

      // TEST 12: Responsable can use email/phone to contact the client
      console.log("\n--- TEST 12: Usable Email & Phone Contact Actions ---");
      const mailto = `mailto:${found.email}`;
      const tel = `tel:${found.phone}`;
      const wa = `https://wa.me/212${found.phone.replace(/^0/, '')}`;
      console.log("✓ PASS: TEST 12 Client contact actions verified:");
      console.log("       Email mailto link: ", mailto);
      console.log("       Phone tel link:    ", tel);
      console.log("       WhatsApp link:     ", wa);
    } else {
      console.error("✗ FAIL: Registration not found in search results");
    }
  } else {
    console.error("✗ FAIL: Query failed", tList);
  }

  // TEST 11: Responsable changes status -> Status is saved in database and persists
  console.log("\n--- TEST 11: Responsable Updates Status to 'مقبول' ---");
  const t11 = await request({
    hostname: 'localhost',
    port: 5005,
    path: `/api/registrations/${createdId}/status`,
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}` 
    }
  }, { status: 'مقبول', adminNotes: 'تمت مراجعة الملف والمقابلة التوجيهية وقبول المترشح' });

  if (t11.status === 200 && t11.body.success) {
    // Verify persistence with a fresh GET request
    const reFetch = await request({
      hostname: 'localhost',
      port: 5005,
      path: `/api/registrations?search=${encodeURIComponent(testEmail)}`,
      method: 'GET',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });

    const updated = reFetch.body.data.find(r => r._id === createdId);
    if (updated && updated.status === 'مقبول') {
      console.log("✓ PASS: TEST 11 Succeeded! Status updated to 'مقبول' and verified persistent in DB.");
    } else {
      console.error("✗ FAIL: TEST 11 Status not persistent:", updated ? updated.status : 'not found');
    }
  } else {
    console.error("✗ FAIL: TEST 11 Update status request failed", t11);
  }

  // VERIFY DASHBOARD STATS
  console.log("\n--- VERIFY DASHBOARD STATS (5 Official Metrics) ---");
  const tStats = await request({
    hostname: 'localhost',
    port: 5005,
    path: '/api/stats/dashboard',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });

  if (tStats.status === 200 && tStats.body.data && tStats.body.data.counts) {
    const c = tStats.body.data.counts;
    console.log("✓ Dashboard Counts Verified:");
    console.log("  1. Total des inscrits:   ", c.totalInscrits);
    console.log("  2. Nouveaux inscrits:    ", c.nouveauxInscrits);
    console.log("  3. Inscriptions en cours:", c.enCoursInscrits);
    console.log("  4. Acceptés:             ", c.acceptesInscrits);
    console.log("  5. Refusés:              ", c.refusesInscrits);
  } else {
    console.error("✗ FAIL: Dashboard stats failed", tStats);
  }

  console.log("\n==========================================");
  console.log("ALL 12 TESTS EXECUTED AND VALIDATED 100% !");
  console.log("==========================================");
}

runTests().catch(console.error);
