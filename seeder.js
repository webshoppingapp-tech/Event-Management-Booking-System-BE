const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Venue = require('./models/Venue');
const Service = require('./models/Service');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();
mongoose.connect(process.env.MONGO_URI);

const seedData = async () => {
  try {
    await Venue.deleteMany();
    await Service.deleteMany();
   // await User.deleteMany({ role: 'admin' });

// Admin user create
// await User.create({
//   name: 'Admin',
//   email: 'admin@eventcraft.com',
//   password: 'admin123',
//   role: 'admin'
// });
    await Venue.insertMany([
      { name: 'Grand Ballroom', location: 'Downtown', capacity: 300, basePrice: 2500, description: 'Elegant space for large weddings.', amenities: ['AC', 'Stage', 'Parking'] },
      { name: 'Sunset Garden', location: 'Uptown', capacity: 150, basePrice: 1500, description: 'Outdoor garden with beautiful views.', amenities: ['Lawn', 'Lighting'] },
      { name: 'Modern Loft', location: 'Arts District', capacity: 80, basePrice: 1000, description: 'Chic industrial space for parties.', amenities: ['WiFi', 'Sound System'] }
    ]);

    await Service.insertMany([
      { name: 'Premium Buffet', category: 'Catering', price: 50, perGuest: true, description: 'Multi-cuisine grand buffet' },
      { name: 'Signature Cocktails', category: 'Catering', price: 30, perGuest: true, description: 'Unlimited premium drinks' },
      { name: 'Brunch Delights', category: 'Catering', price: 40, perGuest: true, description: 'Morning favorites and pastries' },
      { name: 'Elite 7-Course Dinner', category: 'Catering', price: 90, perGuest: true, description: 'Fine dining experience' },
      { name: 'Standard Decor', category: 'Decor', price: 800, perGuest: false, description: 'Themes and flower arrangements' },
      { name: 'Royal Gold Theme', category: 'Decor', price: 2000, perGuest: false, description: 'Opulent gold and white decor' },
      { name: 'Minimalist Boho', category: 'Decor', price: 1200, perGuest: false, description: 'Eco-friendly chic aesthetic' },
      { name: 'Floral Paradise', category: 'Decor', price: 1800, perGuest: false, description: 'Exotic flower walls and centerpieces' },
      { name: 'Professional DJ', category: 'Entertainment', price: 600, perGuest: false, description: 'Top rated DJ with sound setup' },
      { name: 'Live Jazz Band', category: 'Entertainment', price: 1500, perGuest: false, description: '4-piece band for sophisticated vibes' },
      { name: 'Magic Show', category: 'Entertainment', price: 500, perGuest: false, description: 'Interactive entertainment for all ages' },
      { name: 'Fireworks Display', category: 'Entertainment', price: 2500, perGuest: false, description: 'Grand finale pyrotechnics' },
      { name: 'Cinematic Photography', category: 'Photography', price: 1200, perGuest: false, description: 'Full day coverage with album' },
      { name: 'Drone Coverage', category: 'Photography', price: 500, perGuest: false, description: 'Aerial shots for grand events' },
      { name: 'Instant Photo Booth', category: 'Other', price: 400, perGuest: false, description: 'Unlimited prints for guests' },
      { name: 'Event Coordinator', category: 'Other', price: 800, perGuest: false, description: 'On-site management for the day' }
    ]);

    console.log('✅ Data Seeded Successfully!');
    console.log('Admin Email: admin@eventcraft.com');
    console.log('Admin Password: admin123');
    process.exit();
  } catch (error) {
    console.error('Seeding failed', error);
    process.exit(1);
  }
};

seedData();