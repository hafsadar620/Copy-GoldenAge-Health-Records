const mongoose = require('mongoose');

const residentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    age: {
        type: Number,
        required: true,
        min: 0
    },
    gender: {
        type: String,
        required: true,
        enum: ['Male', 'Female', 'Other']
    },
    room: {
        type: String,
        required: true,
        trim: true
    },
    emergencyContact: {
        name: {
            type: String,
            trim: true
        },
        phone: {
            type: String,
            trim: true
        },
        relationship: {
            type: String,
            trim: true
        }
    },
    medicalHistory: {
        type: String,
        trim: true
    },
    diagnosis: {
        type: String,
        trim: true
    },
    medications: {
        type: String,
        trim: true
    },
    allergies: {
        type: String,
        trim: true
    },
    bloodGroup: {
        type: String,
        enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', '']
    },
    checkupDate: {
        type: Date
    },
    checkupCompleted: {
        type: Boolean,
        default: false
    },
    checkupCompletedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    checkupCompletedAt: {
        type: Date
    },
    admissionDate: {
        type: Date,
        default: Date.now
    },
    isActive: {
        type: Boolean,
        default: true
    },
    notes: [{
        note: String,
        addedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        addedAt: {
            type: Date,
            default: Date.now
        }
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Index for faster searches
residentSchema.index({ name: 'text', room: 'text' });

module.exports = mongoose.model('Resident', residentSchema);
