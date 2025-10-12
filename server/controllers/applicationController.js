import Application from '../models/Application.js';
import Project from '../models/Project.js';
import Freelancer from '../models/Freelancer.js';
import asyncHandler from 'express-async-handler';

// @desc    Freelancer submits a proposal/application
// @route   POST /api/applications
// @access  Private (Freelancer Only)
const submitApplication = asyncHandler(async (req, res) => {
    // 1. Check if user is a freelancer
    if (req.user.accountType !== 'freelancer') {
        res.status(403);
        throw new Error('Only freelancers can submit applications.');
    }

    const { projectId, proposal, rate, portfolioLink } = req.body;

    // 2. Basic Validation
    if (!projectId || !proposal || !rate) {
        res.status(400);
        throw new Error('Please provide project ID, proposal text, and a rate.');
    }

    // 3. Find Freelancer Profile (to link the application to the extended profile)
    const freelancerProfile = await Freelancer.findOne({ user: req.user._id });
    if (!freelancerProfile) {
        res.status(404);
        throw new Error('Freelancer profile not found. Please complete your profile first.');
    }

    // 4. Check if project exists
    const project = await Project.findById(projectId);
    if (!project) {
        res.status(404);
        throw new Error('Project not found.');
    }

    // 5. Check if the freelancer has already applied
    const existingApplication = await Application.findOne({ 
        project: projectId, 
        freelancer: freelancerProfile._id 
    });
    if (existingApplication) {
        res.status(400);
        throw new Error('You have already applied for this project.');
    }

    // 6. Create the application
    const application = await Application.create({
        project: projectId,
        freelancer: freelancerProfile._id,
        proposal,
        rate,
        portfolioLink,
    });

    res.status(201).json(application);
});

// @desc    Client views all applications for a specific project
// @route   GET /api/projects/:projectId/applications
// @access  Private (Client Only)
const getProjectApplications = asyncHandler(async (req, res) => {
    // 1. Check if user is a client
    if (req.user.accountType !== 'client') {
        res.status(403);
        throw new Error('Only clients can view project applications.');
    }

    const { projectId } = req.params;

    // 2. Check if project exists and belongs to the client
    const project = await Project.findById(projectId);
    if (!project) {
        res.status(404);
        throw new Error('Project not found.');
    }

    if (project.client.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized to view applications for this project.');
    }

    // 3. Find and populate applications
    const applications = await Application.find({ project: projectId })
        .populate('freelancer', 'skills experience bio'); // Populate freelancer profile details

    res.json(applications);
});


// @desc    Client accepts/rejects an application
// @route   PUT /api/applications/:id/status
// @access  Private (Client Only)
const updateApplicationStatus = asyncHandler(async (req, res) => {
    // 1. Check if user is a client
    if (req.user.accountType !== 'client') {
        res.status(403);
        throw new Error('Only clients can update application status.');
    }

    const { status } = req.body; // Expects 'accepted' or 'rejected'
    const { id } = req.params;

    const application = await Application.findById(id).populate('project');

    if (!application) {
        res.status(404);
        throw new Error('Application not found.');
    }

    // 2. Verify the client owns the project related to the application
    if (application.project.client.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized to update this application status.');
    }

    // 3. Update status and save
    if (['accepted', 'rejected'].includes(status)) {
        application.status = status;
        await application.save();

        // 4. If accepted, potentially update the Project model with the selected freelancer
        if (status === 'accepted') {
            const project = application.project;
            project.selectedFreelancer = application.freelancer; // Link freelancer profile ID
            project.status = 'in-progress';
            await project.save();

            res.json({ message: 'Application accepted and project status updated.', application });
            return;
        }

        res.json({ message: `Application status set to ${status}.`, application });

    } else {
        res.status(400);
        throw new Error('Invalid status value. Must be "accepted" or "rejected".');
    }
});

export {
    submitApplication,
    getProjectApplications,
    updateApplicationStatus,
};