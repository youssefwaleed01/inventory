const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../config.env') });

// Import models
const User = require('../models/User');
const Product = require('../models/Product');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

const seedDatabase = async () => {
  try {
    console.log('\n🌱 Starting database seed...\n');

    // Check if users already exist
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log('⚠️  Users already exist. Skipping user creation.');
      console.log('   To recreate users, delete them first or modify this script.\n');
    } else {
      // Create users
      const admin = await User.create({
        name: 'Admin User',
        email: 'admin@erp.com',
        password: 'password123',
        role: 'admin',
        department: 'Inventory'
      });
      console.log('✅ Admin user created:', admin.email);

      const manager = await User.create({
        name: 'Inventory Manager',
        email: 'manager@erp.com',
        password: 'password123',
        role: 'manager',
        department: 'Inventory'
      });
      console.log('✅ Manager user created:', manager.email);

      const employee = await User.create({
        name: 'Inventory Employee',
        email: 'employee@erp.com',
        password: 'password123',
        role: 'employee',
        department: 'Inventory'
      });
      console.log('✅ Employee user created:', employee.email);
    }

    // Optional: Create sample products
    const existingProducts = await Product.countDocuments();
    if (existingProducts > 0) {
      console.log('⚠️  Products already exist. Skipping sample product creation.\n');
    } else {
      const sampleProducts = [
        {
          name: 'Steel Rod',
          sku: 'RAW-STEEL-001',
          description: 'High-grade steel rod for manufacturing',
          category: 'raw-material',
          unit: 'kg',
          currentStock: 1000,
          minStockLevel: 200,
          maxStockLevel: 5000,
          unitCost: 5.50,
          isActive: true
        },
        {
          name: 'Aluminum Sheet',
          sku: 'RAW-ALUM-001',
          description: 'Standard aluminum sheet',
          category: 'raw-material',
          unit: 'sheet',
          currentStock: 250,
          minStockLevel: 50,
          maxStockLevel: 1000,
          unitCost: 12.00,
          isActive: true
        },
        {
          name: 'Finished Widget',
          sku: 'FG-WIDGET-001',
          description: 'Completed widget ready for sale',
          category: 'finished-good',
          unit: 'piece',
          currentStock: 500,
          minStockLevel: 100,
          maxStockLevel: 2000,
          unitCost: 15.00,
          sellingPrice: 25.00,
          isActive: true
        },
        {
          name: 'Premium Product',
          sku: 'FG-PREMIUM-001',
          description: 'High-quality finished product',
          category: 'finished-good',
          unit: 'piece',
          currentStock: 150,
          minStockLevel: 50,
          maxStockLevel: 500,
          unitCost: 30.00,
          sellingPrice: 50.00,
          isActive: true
        }
      ];

      for (const product of sampleProducts) {
        const created = await Product.create(product);
        console.log(`✅ Product created: ${created.name} (${created.sku})`);
      }
    }

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Admin:   admin@erp.com / password123');
    console.log('   Manager: manager@erp.com / password123');
    console.log('   Employee: employee@erp.com / password123');
    console.log('\n⚠️  IMPORTANT: Change passwords after first login!');
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

// Run seed
seedDatabase();

