const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/iafpp_db');
  console.log('Connected to MongoDB');

  const result = await mongoose.connection.db.collection('registrations').updateMany(
    { paymentStatus: { $exists: false } },
    {
      $set: {
        paymentStatus: 'Non payé',
        paymentAmount: 1500,
        paymentDate: null,
        paymentMethod: ''
      }
    }
  );

  console.log('Migrated registrations:', result.modifiedCount);

  // Let's verify counts
  const allCount = await mongoose.connection.db.collection('registrations').countDocuments();
  const unpaidCount = await mongoose.connection.db.collection('registrations').countDocuments({ paymentStatus: 'Non payé' });
  console.log('Total registrations in DB:', allCount, 'Unpaid registrations in DB:', unpaidCount);

  process.exit(0);
}

run().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
