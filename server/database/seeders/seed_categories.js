require('dotenv').config();

const { Category } = require('../../models/index');
const { connectDB } = require('../../config/db');

const categories = [
  { name: 'Newborns', slug: 'newborns', icon: '👶', description: 'Everything for your newborn', sortOrder: 1 },
  { name: 'Clothing', slug: 'clothing', icon: '👕', description: 'Baby and toddler clothing', sortOrder: 2 },
  { name: 'Toys', slug: 'toys', icon: '🧸', description: 'Educational and fun toys', sortOrder: 3 },
  { name: 'Accessories', slug: 'accessories', icon: '🎒', description: 'Baby accessories and bags', sortOrder: 4 },
  { name: 'Feeding', slug: 'feeding', icon: '🍼', description: 'Bottles, bibs, and feeding gear', sortOrder: 5 },
  { name: 'Sleep & Nursery', slug: 'sleep-nursery', icon: '🛏', description: 'Cots, bedding, and nursery items', sortOrder: 6 },
  { name: 'For Motorists', slug: 'for-motorists', icon: '🚗', description: 'Car seats and travel gear', sortOrder: 7 },
  { name: 'Skincare', slug: 'skincare', icon: '🧴', description: 'Gentle baby skincare', sortOrder: 8 },
  { name: 'Assistive Equipment', slug: 'assistive', icon: '♿', description: 'Supportive and assistive gear', sortOrder: 9 },
  { name: 'Gifts', slug: 'gifts', icon: '🎁', description: 'Perfect gift bundles', sortOrder: 10 }
];

async function seed() {
  try {
    await connectDB();
    for (const cat of categories) {
      await Category.findOrCreate({ where: { slug: cat.slug }, defaults: cat });
    }
    console.log('✅ Categories seeded');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
}

module.exports = { seed };
if (require.main === module) seed();
