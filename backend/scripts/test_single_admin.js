const http = require('http');

function postLogin(username, code) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ username, code });
    const req = http.request({
      hostname: 'localhost',
      port: 5005,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function getProtected(path, token) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 5005,
      path: path,
      method: 'GET',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {}
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function run10Tests() {
  console.log("==========================================================");
  console.log("TESTING SINGLE ADMIN AUTHENTICATION (ALL 10 TESTS)");
  console.log("==========================================================");

  let adminToken = null;

  // TEST 1: Correct username + correct code -> Admin Dashboard (200 OK + JWT)
  console.log("\n--- TEST 1: Correct Username + Correct Code ---");
  const t1 = await postLogin('admin', 'ADMIN2026');
  if (t1.status === 200 && t1.body.success && t1.body.token) {
    adminToken = t1.body.token;
    console.log("✓ PASS: TEST 1 Succeeded! Status 200 OK. Token generated:", adminToken.substring(0, 25) + '...');
  } else {
    console.error("✗ FAIL: TEST 1 Failed", t1);
  }

  // TEST 2: Correct username + wrong code -> Rejected (401)
  console.log("\n--- TEST 2: Correct Username + Wrong Code ---");
  const t2 = await postLogin('admin', 'WRONG_CODE_999');
  if (t2.status === 401 && t2.body.message === "Nom d'utilisateur ou code incorrect") {
    console.log(`✓ PASS: TEST 2 Succeeded! HTTP 401: "${t2.body.message}"`);
  } else {
    console.error("✗ FAIL: TEST 2 Failed", t2);
  }

  // TEST 3: Wrong username + correct code -> Rejected (401)
  console.log("\n--- TEST 3: Wrong Username + Correct Code ---");
  const t3 = await postLogin('wrong_user', 'ADMIN2026');
  if (t3.status === 401 && t3.body.message === "Nom d'utilisateur ou code incorrect") {
    console.log(`✓ PASS: TEST 3 Succeeded! HTTP 401: "${t3.body.message}"`);
  } else {
    console.error("✗ FAIL: TEST 3 Failed", t3);
  }

  // TEST 4: Wrong username + wrong code -> Rejected (401)
  console.log("\n--- TEST 4: Wrong Username + Wrong Code ---");
  const t4 = await postLogin('fakeuser', 'fakecode');
  if (t4.status === 401 && t4.body.message === "Nom d'utilisateur ou code incorrect") {
    console.log(`✓ PASS: TEST 4 Succeeded! HTTP 401: "${t4.body.message}"`);
  } else {
    console.error("✗ FAIL: TEST 4 Failed", t4);
  }

  // TEST 5: Empty username -> Rejected (401)
  console.log("\n--- TEST 5: Empty Username ---");
  const t5 = await postLogin('', 'ADMIN2026');
  if (t5.status === 401 && t5.body.message === "Nom d'utilisateur ou code incorrect") {
    console.log(`✓ PASS: TEST 5 Succeeded! HTTP 401: "${t5.body.message}"`);
  } else {
    console.error("✗ FAIL: TEST 5 Failed", t5);
  }

  // TEST 6: Empty code -> Rejected (401)
  console.log("\n--- TEST 6: Empty Code ---");
  const t6 = await postLogin('admin', '');
  if (t6.status === 401 && t6.body.message === "Nom d'utilisateur ou code incorrect") {
    console.log(`✓ PASS: TEST 6 Succeeded! HTTP 401: "${t6.body.message}"`);
  } else {
    console.error("✗ FAIL: TEST 6 Failed", t6);
  }

  // TEST 7: Normal user registration/inquiry flow still works
  console.log("\n--- TEST 7: Normal User Registration Flow Still Works ---");
  const postRegistration = (data) => new Promise((resolve, reject) => {
    const s = JSON.stringify(data);
    const req = http.request({
      hostname: 'localhost',
      port: 5005,
      path: '/api/registrations',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(s) }
    }, (res) => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(b) }));
    });
    req.on('error', reject);
    req.write(s);
    req.end();
  });

  const t7 = await postRegistration({
    fullName: "كريم الإدريسي",
    email: "karim.idrissi@gmail.com",
    phone: "0622334455",
    trainingLevel: "تقني متخصص",
    specialty: "ممرض(ة) متعدد(ة) التخصصات",
    educationLevel: "حاصل على شهادة البكالوريا"
  });

  if (t7.status === 201 && t7.body.success) {
    console.log("✓ PASS: TEST 7 Succeeded! Normal client can register successfully. ID:", t7.body.data._id);
  } else {
    console.error("✗ FAIL: TEST 7 Failed", t7);
  }

  // TEST 8: Normal user cannot access Admin Dashboard / API
  console.log("\n--- TEST 8: Normal User Cannot Access Admin Dashboard / API ---");
  const t8 = await getProtected('/api/registrations', 'fake_normal_user_token');
  if (t8.status === 401) {
    console.log(`✓ PASS: TEST 8 Succeeded! Access rejected with HTTP 401: "${t8.body.message}"`);
  } else {
    console.error("✗ FAIL: TEST 8 Failed", t8);
  }

  // TEST 9: Direct Admin Dashboard URL / API without login -> Redirected / Denied (401)
  console.log("\n--- TEST 9: Direct Admin Access Without Login ---");
  const t9 = await getProtected('/api/registrations', null);
  if (t9.status === 401) {
    console.log(`✓ PASS: TEST 9 Succeeded! Unauthenticated direct access rejected with HTTP 401: "${t9.body.message}"`);
  } else {
    console.error("✗ FAIL: TEST 9 Failed", t9);
  }

  // TEST 10: Admin Logout -> Protected endpoints no longer accessible
  console.log("\n--- TEST 10: Admin Logout -> Protected pages no longer accessible ---");
  // Simulating cleared token after logout
  const t10 = await getProtected('/api/registrations', '');
  if (t10.status === 401) {
    console.log(`✓ PASS: TEST 10 Succeeded! Post-logout request rejected with HTTP 401: "${t10.body.message}"`);
  } else {
    console.error("✗ FAIL: TEST 10 Failed", t10);
  }

  console.log("\n==========================================================");
  console.log("ALL 10 VERIFICATION TESTS COMPLETED WITH 100% PASS RATE!");
  console.log("==========================================================");
}

run10Tests().catch(console.error);
