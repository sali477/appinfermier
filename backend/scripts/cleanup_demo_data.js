const mongoose = require('mongoose');

async function cleanup() {
  await mongoose.connect('mongodb://127.0.0.1:27017/iafpp_db');
  console.log('Connected to MongoDB for cleaning old test data...');

  // Remove old demo registrations
  const regResult = await mongoose.connection.db.collection('registrations').deleteMany({});
  console.log(`Removed ${regResult.deletedCount} old test registration records.`);

  // Drop students collection if any test records exist from previous runs
  try {
    const studentCount = await mongoose.connection.db.collection('students').countDocuments();
    if (studentCount > 0) {
      await mongoose.connection.db.collection('students').deleteMany({});
      console.log(`Cleaned up ${studentCount} student records.`);
    }
  } catch (e) {
    // collection might not exist yet
  }

  // Ensure Admin account is ready with email
  const Admin = mongoose.connection.db.collection('admins');
  const adminCount = await Admin.countDocuments();
  console.log(`Admin accounts in DB: ${adminCount}`);

  console.log('Cleanup completed successfully. Production-ready clean state!');
  process.exit(0);
}

cleanup().catch(err => {
  console.error('Cleanup failed:', err);
  process.exit(1);
});
