const express = require('express');
const router = express.Router();
const Resident = require('../models/Resident');
const jwt = require('jsonwebtoken');

// Middleware to verify token
const authMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ 
                success: false, 
                message: 'No token provided' 
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid token' 
        });
    }
};

// Middleware to check if user is NOT staff (admin or doctor only)
const restrictStaff = (req, res, next) => {
    if (req.user.role === 'staff') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Staff members do not have permission for this action.'
        });
    }
    next();
};

// @route   GET /api/residents/upcoming-checkups/list
// @desc    Get all residents with upcoming checkups (not completed)
// @access  Private
// IMPORTANT: This route must come BEFORE /:id route
router.get('/upcoming-checkups/list', authMiddleware, async (req, res) => {
    try {
        console.log('Fetching upcoming checkups...');
        
        // Find all residents with checkup dates that are not completed
        // This includes both upcoming and overdue checkups
        const residents = await Resident.find({
            isActive: { $ne: false },
            checkupDate: { $exists: true, $ne: null, $ne: '' },
            $or: [
                { checkupCompleted: false },
                { checkupCompleted: { $exists: false } },
                { checkupCompleted: null }
            ]
        })
        .sort({ checkupDate: 1 })
        .populate('createdBy', 'username fullName')
        .populate('checkupCompletedBy', 'username fullName');

        console.log('Found upcoming checkups:', residents.length);
        console.log('Residents:', residents.map(r => ({ name: r.name, checkupDate: r.checkupDate, checkupCompleted: r.checkupCompleted })));
        
        res.json({
            success: true,
            count: residents.length,
            residents
        });
    } catch (error) {
        console.error('Get upcoming checkups error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching upcoming checkups',
            error: error.message
        });
    }
});

// @route   GET /api/residents/stats/dashboard
// @desc    Get dashboard statistics
// @access  Private
// IMPORTANT: This route must come BEFORE /:id route
router.get('/stats/dashboard', authMiddleware, async (req, res) => {
    try {
        const totalResidents = await Resident.countDocuments({ isActive: true });

        const residentsWithMeds = await Resident.countDocuments({
            isActive: true,
            medications: { $exists: true, $ne: '' }
      });

        const upcomingCheckups = await Resident.countDocuments({
            isActive: true,
            checkupDate: { $gte: new Date() },
            checkupCompleted: false
    });

        res.json({
            success: true,
            stats: {
                totalResidents,
                residentsWithMeds,
                upcomingCheckups
            }
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics',
            error: error.message
        });
    }
});

// @route   GET /api/residents
// @desc    Get all residents
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { search, isActive } = req.query;
        
        let query = {};
        
        // By default, only show active residents (not deleted)
        if (isActive !== undefined) {
            query.isActive = isActive === 'true';
        } else {
            // Default: only show active residents
            query.isActive = { $ne: false };
        }
        
        // Search by name or room
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { room: { $regex: search, $options: 'i' } }
            ];
        }

        const residents = await Resident.find(query)
            .sort({ createdAt: -1 })
            .populate('createdBy', 'username fullName')
            .populate('updatedBy', 'username fullName');

        res.json({ 
            success: true, 
            count: residents.length,
            residents 
        });
    } catch (error) {
        console.error('Get residents error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching residents',
            error: error.message 
        });
    }
});

// @route   GET /api/residents/:id
// @desc    Get single resident
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const resident = await Resident.findById(req.params.id)
            .populate('createdBy', 'username fullName')
            .populate('updatedBy', 'username fullName')
            .populate('notes.addedBy', 'username fullName');

        if (!resident) {
            return res.status(404).json({ 
                success: false, 
                message: 'Resident not found' 
            });
        }

        res.json({ 
            success: true, 
            resident 
        });
    } catch (error) {
        console.error('Get resident error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching resident',
            error: error.message 
        });
    }
});

// @route   POST /api/residents
// @desc    Create new resident
// @access  Private (Admin/Doctor only)
router.post('/', authMiddleware, restrictStaff, async (req, res) => {
    try {
        const residentData = {
            ...req.body,
            createdBy: req.user.id,
            emergencyContact: {
                name: req.body.emergencyName,
                phone: req.body.emergencyPhone,
                relationship: req.body.emergencyRelationship
            }
        };

        const resident = new Resident(residentData);
        await resident.save();

        res.status(201).json({ 
            success: true, 
            message: 'Resident added successfully',
            resident 
        });
    } catch (error) {
        console.error('Create resident error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating resident',
            error: error.message 
        });
    }
});

// @route   PUT /api/residents/:id
// @desc    Update resident
// @access  Private (Admin/Doctor only)
router.put('/:id', authMiddleware, restrictStaff, async (req, res) => {
    try {
        const updateData = {
            ...req.body,
            updatedBy: req.user.id,
            emergencyContact: {
                name: req.body.emergencyName,
                phone: req.body.emergencyPhone,
                relationship: req.body.emergencyRelationship
            }
        };

        const resident = await Resident.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!resident) {
            return res.status(404).json({ 
                success: false, 
                message: 'Resident not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Resident updated successfully',
            resident 
        });
    } catch (error) {
        console.error('Update resident error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating resident',
            error: error.message 
        });
    }
});

// @route   DELETE /api/residents/:id
// @desc    Delete resident (soft delete)
// @access  Private (Admin/Doctor only)
router.delete('/:id', authMiddleware, restrictStaff, async (req, res) => {
    try {
        const resident = await Resident.findByIdAndUpdate(
            req.params.id,
            { isActive: false, updatedBy: req.user.id },
            { new: true }
        );

        if (!resident) {
            return res.status(404).json({ 
                success: false, 
                message: 'Resident not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Resident deleted successfully' 
        });
    } catch (error) {
        console.error('Delete resident error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting resident',
            error: error.message 
        });
    }
});

// @route   POST /api/residents/:id/notes
// @desc    Add note to resident
// @access  Private
router.post('/:id/notes', authMiddleware, async (req, res) => {
    try {
        const { note } = req.body;

        const resident = await Resident.findById(req.params.id);
        
        if (!resident) {
            return res.status(404).json({ 
                success: false, 
                message: 'Resident not found' 
            });
        }

        resident.notes.push({
            note,
            addedBy: req.user.id
        });

        await resident.save();

        res.json({ 
            success: true, 
            message: 'Note added successfully',
            resident 
        });
    } catch (error) {
        console.error('Add note error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error adding note',
            error: error.message 
        });
    }
});

// @route   PUT /api/residents/:id/complete-checkup
// @desc    Mark checkup as completed
// @access  Private (Admin only)
router.put('/:id/complete-checkup', authMiddleware, restrictStaff, async (req, res) => {
    try {
        const resident = await Resident.findById(req.params.id);

        if (!resident) {
            return res.status(404).json({
                success: false,
                message: 'Resident not found'
            });
        }

        resident.checkupCompleted = true;
        resident.checkupCompletedBy = req.user.id;
        resident.checkupCompletedAt = new Date();
        resident.updatedBy = req.user.id;

        await resident.save();

        res.json({
            success: true,
            message: 'Checkup marked as completed',
            resident
        });
    } catch (error) {
        console.error('Complete checkup error:', error);
        res.status(500).json({
            success: false,
            message: 'Error completing checkup',
            error: error.message
        });
    }
});

module.exports = router;
