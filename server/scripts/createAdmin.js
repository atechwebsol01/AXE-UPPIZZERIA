// server/scripts/createAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

async function createAdminUser() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log('Connected to MongoDB...');

        // Check if admin already exists
        const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
        
        if (adminExists) {
            console.log('Admin user already exists');
            return;
        }

        // Create admin user
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
        
        const admin = new User({
            firstName: process.env.ADMIN_FIRST_NAME,
            lastName: process.env.ADMIN_LAST_NAME,
            email: process.env.ADMIN_EMAIL,
            password: hashedPassword,
            role: 'admin',
            isEmailVerified: true,
            accountStatus: 'active',
            permissions: [
                'user_manage',
                'order_manage',
                'menu_manage',
                'promotion_manage',
                'analytics_view'
            ]
        });

        await admin.save();
        console.log('Admin user created successfully!');
        console.log('Email:', process.env.ADMIN_EMAIL);
        console.log('Password:', process.env.ADMIN_PASSWORD);

    } catch (error) {
        console.error('Error creating admin user:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

// Run the script
createAdminUser();
