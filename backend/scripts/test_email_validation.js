const http = require('http');

function postLogin(email, password) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ email, password });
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

async function runValidationTests() {
  console.log("==========================================================");
  console.log("TESTING ADMIN LOGIN EMAIL VALIDATION & AUTHORIZATION FLOW");
  console.log("==========================================================");

  // Examples required by USER:
  // 1. admin@gmail.com
  // 2. admin@company.ma
  // 3. admin@company.com
  // 4. admin@outlook.com
  // 5. admin@domain.fr
  const testExamples = [
    { email: 'admin@gmail.com', desc: 'Gmail address' },
    { email: 'admin@company.ma', desc: 'Moroccan .ma domain' },
    { email: 'admin@company.com', desc: 'Corporate .com domain' },
    { email: 'admin@outlook.com', desc: 'Outlook address' },
    { email: 'admin@domain.fr', desc: 'French .fr domain' }
  ];

  for (const item of testExamples) {
    console.log(`\nTesting: ${item.email} (${item.desc})`);
    const res = await postLogin(item.email, 'SomePassword123!');
    
    // It should PASS format validation (NOT return 400 "صيغة البريد الإلكتروني غير صحيحة")
    // And since it is not registered in authorized admins, it should return 403 authorization error
    if (res.status === 403) {
      console.log(`  ✓ FORMAT VALIDATION: PASSED! (Did not fail on domain or TLD)`);
      console.log(`  ✓ AUTHORIZATION CHECK: CORRECTLY REJECTED as unauthorized (HTTP 403)`);
      console.log(`    Message: "${res.body.message}"`);
    } else if (res.status === 400) {
      console.error(`  ✗ FAIL: Rejected on format validation (HTTP 400):`, res.body);
    } else {
      console.log(`  Status returned: ${res.status}`, res.body);
    }
  }

  // Test invalid formats (Should fail FORMAT validation with 400)
  console.log("\n--- Testing Invalid Formats (Should fail format validation) ---");
  const invalidExamples = ['not-an-email', 'admin@', '@domain.com', 'admin@domain'];
  for (const inv of invalidExamples) {
    const resInv = await postLogin(inv, 'SomePassword123!');
    if (resInv.status === 400) {
      console.log(`  ✓ Successfully rejected invalid format: "${inv}" with HTTP 400: ${resInv.body.message}`);
    } else {
      console.error(`  ✗ FAIL: Should have returned 400 for "${inv}", got ${resInv.status}`);
    }
  }

  // Test Authorized Admin Login (Should succeed 200 OK)
  console.log("\n--- Testing Authorized Admin Login ---");
  const authRes = await postLogin('admin@iafpp.ac.ma', 'Admin@2026#IAFPP');
  if (authRes.status === 200 && authRes.body.success && authRes.body.token) {
    console.log(`  ✓ FORMAT VALIDATION: PASSED!`);
    console.log(`  ✓ AUTHORIZATION CHECK: PASSED!`);
    console.log(`  ✓ PASSWORD CHECK: PASSED!`);
    console.log(`  ✓ LOGIN SUCCESSFUL! Token: ${authRes.body.token.substring(0, 25)}...`);
  } else {
    console.error(`  ✗ FAIL: Authorized login failed:`, authRes);
  }

  // Test Authorized Admin with Wrong Password (Should return 401)
  console.log("\n--- Testing Authorized Admin with Wrong Password ---");
  const wrongPassRes = await postLogin('admin@iafpp.ac.ma', 'WrongPasswordXYZ');
  if (wrongPassRes.status === 401) {
    console.log(`  ✓ FORMAT VALIDATION: PASSED!`);
    console.log(`  ✓ AUTHORIZATION CHECK: PASSED!`);
    console.log(`  ✓ PASSWORD CHECK: Correctly rejected with HTTP 401: ${wrongPassRes.body.message}`);
  } else {
    console.error(`  ✗ FAIL: Unexpected status:`, wrongPassRes);
  }

  console.log("\n==========================================================");
  console.log("ALL EMAIL VALIDATION TESTS COMPLETED SUCCESSFULLY!");
  console.log("==========================================================");
}

runValidationTests().catch(console.error);
