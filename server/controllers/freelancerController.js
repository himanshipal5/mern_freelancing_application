import Freelancer from '../models/Freelancer.js';
import asyncHandler from 'express-async-handler';

// @desc    Get all freelancer profiles
// @route   GET /api/freelancers
// @access  Public
const getFreelancers = asyncHandler(async (req, res) => {
    const freelancers = await Freelancer.find({})
        .populate('user', 'name email accountType'); // Show basic user info

    res.json(freelancers);
});

// @desc    Get a single freelancer profile by ID
// @route   GET /api/freelancers/:id
// @access  Public
const getFreelancerById = asyncHandler(async (req, res) => {
    const freelancer = await Freelancer.findById(req.params.id)
        .populate('user', 'name email');
    
    if (freelancer) {
        res.json(freelancer);
    } else {
        res.status(404);
        throw new Error('Freelancer not found');
    }
});

// @desc    Update freelancer profile details
// @route   PUT /api/freelancers/profile
// @access  Private (Freelancer Only)
const updateFreelancerProfile = asyncHandler(async (req, res) => {
    // 1. Check if user is a freelancer
    if (req.user.accountType !== 'freelancer') {
        res.status(403);
        throw new Error('Not authorized to update this profile.');
    }

    // 2. Find the profile linked to the logged-in user
    const freelancer = await Freelancer.findOne({ user: req.user._id });

    if (freelancer) {
        const { skills, experience, bio, portfolioLink } = req.body;

        freelancer.skills = skills || freelancer.skills;
        freelancer.experience = experience || freelancer.experience;
        freelancer.bio = bio || freelancer.bio;
        freelancer.portfolioLink = portfolioLink || freelancer.portfolioLink;

        const updatedProfile = await freelancer.save();
        res.json(updatedProfile);
    } else {
        res.status(404);
        throw new Error('Freelancer profile not found. Complete basic registration first.');
    }
});

export {
    getFreelancers,
    getFreelancerById,
    updateFreelancerProfile,
};