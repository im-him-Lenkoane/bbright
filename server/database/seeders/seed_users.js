require('dotenv').config();

const { User } = require('../../models/index');

async function seed() {
  await User.findOrCreate({
    where: { email: 'superadmin@bravebright.co.za' },
    defaults: { firstName: 'Super', lastName: 'Admin', email: 'superadmin@bravebright.co.za', password: 'Admin@1234!', role: 'super_admin', isVerified: true }
  });
  await User.findOrCreate({
    where: { email: 'products@bravebright.co.za' },
    defaults: { firstName: 'Zanele', lastName: 'Mokoena', email: 'products@bravebright.co.za', password: 'Admin@1234!', role: 'product_admin', isVerified: true }
  });
  await User.findOrCreate({
    where: { email: 'officer1@bravebright.co.za' },
    defaults: { firstName: 'Nomsa', lastName: 'Dlamini', email: 'officer1@bravebright.co.za', password: 'Officer@1234!', role: 'fulfillment_officer', isVerified: true }
  });
  console.log('✅ Users seeded — Login: superadmin@bravebright.co.za / Admin@1234!');
}

module.exports = { seed };
if (require.main === module) seed();
