const mongoose = require('mongoose');
const Resident = require('../models/Resident');
const User = require('../models/User');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => {
    console.error('❌ MongoDB Connection Error:', err);
    process.exit(1);
});

const addTestData = async () => {
    try {
        // Find admin user
        const admin = await User.findOne({ role: 'admin' });
        if (!admin) {
            console.log('❌ Admin user not found. Please create admin first.');
            process.exit(1);
        }

        // Create test residents with upcoming checkups
        const testResidents = [
            {
                name: 'Ahmed Khan',
                age: 75,
                gender: 'Male',
                room: '101',
                emergencyContact: {
                    name: 'Sara Khan',
                    phone: '0300-1234567',
                    relationship: 'Daughter'
                },
                medicalHistory: 'Hypertension, Diabetes',
                diagnosis: 'Type 2 Diabetes',
                medications: 'Metformin 500mg twice daily\nAmlodipine 5mg once daily',
                allergies: 'None',
                bloodGroup: 'B+',
                checkupDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                admissionDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
                isActive: true,
                createdBy: admin._id
            },
            {
                name: 'Fatima Begum',
                age: 68,
                gender: 'Female',
                room: '102',
                emergencyContact: {
                    name: 'Ali Begum',
                    phone: '0301-7654321',
                    relationship: 'Son'
                },
                medicalHistory: 'Arthritis',
                diagnosis: 'Osteoarthritis',
                medications: 'Ibuprofen 400mg as needed\nCalcium supplements daily',
                allergies: 'Penicillin',
                bloodGroup: 'A-',
                checkupDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
                admissionDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
                isActive: true,
                createdBy: admin._id
            },
            {
                name: 'Muhammad Ali',
                age: 82,
                gender: 'Male',
                room: '103',
                emergencyContact: {
                    name: 'Zara Ali',
                    phone: '0302-9876543',
                    relationship: 'Granddaughter'
                },
                medicalHistory: 'Heart disease',
                diagnosis: 'Coronary Artery Disease',
                medications: 'Aspirin 75mg daily\nAtorvastatin 20mg daily\nBisoprolol 2.5mg daily',
                allergies: 'None',
                bloodGroup: 'O+',
                checkupDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (overdue)
                admissionDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
                isActive: true,
                createdBy: admin._id
            }
        ];

        for (const residentData of testResidents) {
            const resident = new Resident(residentData);
            await resident.save();
            console.log(`✅ Added resident: ${resident.name}`);
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ Test data added successfully!');
        console.log('📊 Added 3 test residents with upcoming/overdue checkups');
        console.log('🔄 Now you can login and see upcoming checkups');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error adding test data:', error);
        process.exit(1);
    }
};

addTestData();
