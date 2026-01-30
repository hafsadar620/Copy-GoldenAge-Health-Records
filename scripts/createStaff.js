const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

async function createStaff() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/goldenage-health');
        console.log('✅ Connected to MongoDB');

        // Check if staff user already exists
        const existingStaff = await User.findOne({ username: 'staff' });
        if (existingStaff) {
            console.log('⚠️  Staff user already exists!');
            console.log('Username: staff');
            console.log('You can use this account or delete it and run this script again.');
            process.exit(0);
        }

        // Create staff user
        const staff = new User({
            username: 'staff',
            password: 'staff123',
            role: 'staff',
            fullName: 'Staff Member',
            email: 'staff@goldenage.com',
            phone: '1234567890'
        });

        await staff.save();

        console.log('\n✅ Staff user created successfully!');
        console.log('\n📋 Login Credentials:');
        console.log('Username: staff');
        console.log('Password: staff123');
        console.log('Role: staff');
        console.log('\n⚠️  Please change the password after first login!');
        console.log('\nYou can now login with these credentials.');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating staff user:', error);
        process.exit(1);
    }
}

createStaff();
