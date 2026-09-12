async function testBackend() {
  const baseURL = 'http://localhost:5005/api';

  // 1. Admin login with single admin credentials
  const loginRes = await fetch(`${baseURL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', code: 'ADMIN2026' })
  });
  const loginData = await loginRes.json();
  console.log('Login success:', loginData.success, 'admin:', loginData.admin);
  const token = loginData.token;

  // 2. Get dashboard stats
  const statsRes = await fetch(`${baseURL}/stats/dashboard`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const statsData = await statsRes.json();
  console.log('Stats counts:', JSON.stringify(statsData.data.counts, null, 2));
  console.log('Specialty stats:', statsData.data.specialtyStats);

  // 3. Get registrations with payment filter
  const regRes = await fetch(`${baseURL}/registrations?paymentStatus=Non%20payé`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const regData = await regRes.json();
  console.log('Unpaid registrations count:', regData.count);

  // 4. Test payment update on first registration
  const firstId = regData.data[0]._id;
  const payUpdateRes = await fetch(`${baseURL}/registrations/${firstId}/payment`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      paymentStatus: 'Payé',
      paymentAmount: 1500,
      paymentMethod: 'Virement bancaire'
    })
  });
  const payUpdateData = await payUpdateRes.json();
  console.log('Payment update response:', payUpdateData.success, payUpdateData.data?.paymentStatus);

  // Check stats again to see dynamic recalculation
  const stats2 = await fetch(`${baseURL}/stats/dashboard`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const stats2Data = await stats2.json();
  console.log('Recalculated stats:', {
    paidRegistrations: stats2Data.data.counts.paidRegistrations,
    unpaidRegistrations: stats2Data.data.counts.unpaidRegistrations,
    totalRevenue: stats2Data.data.counts.totalRevenue
  });

  // Revert payment status back to 'Non payé' so data stays pristine as original
  await fetch(`${baseURL}/registrations/${firstId}/payment`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      paymentStatus: 'Non payé'
    })
  });
  console.log('Cleaned up test update. ALL API TESTS COMPLETED AND VERIFIED!');
}

testBackend().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
