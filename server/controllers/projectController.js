import Project from '../models/Project.js';
import asyncHandler from 'express-async-handler';

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private/Client
const createProject = asyncHandler(async (req, res) => {
    // Check if the user is a client (assuming accountType is available on req.user from protect middleware)
    if (req.user.accountType !== 'client') {
        res.status(403);
        throw new Error('Not authorized as a client to post a project');
    }

    const { title, description, budget, skillsRequired } = req.body;

    // Check for required fields
    if (!title || !description || !budget || !skillsRequired) {
        res.status(400);
        throw new Error('Please fill all required fields: title, description, budget, and skills.');
    }

    const project = await Project.create({
        client: req.user._id, // Assign the logged-in user as the client
        title,
        description,
        budget,
        skillsRequired,
        // Status defaults to 'open' from the schema
    });

    res.status(201).json(project);
});

// @desc    Get all projects (with filtering/search later)
// @route   GET /api/projects
// @access  Public
const getProjects = asyncHandler(async (req, res) => {
    // Find all projects that are currently 'open'
    // Implement search/filter logic here later (e.g., const keyword = req.query.keyword)
    const projects = await Project.find({ status: 'open' }).populate('client', 'name email'); // Populate client name/email

    res.json(projects);
});

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Public
const getProjectById = asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id).populate('client', 'name email');

    if (project) {
        res.json(project);
    } else {
        res.status(404);
        throw new Error('Project not found');
    }
});

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private/Client
const updateProject = asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);

    if (project) {
        // Check if the project belongs to the logged-in client
        if (project.client.toString() !== req.user._id.toString()) {
            res.status(401);
            throw new Error('User not authorized to update this project');
        }

        // Only allow updates to title, description, budget, skillsRequired
        project.title = req.body.title || project.title;
        project.description = req.body.description || project.description;
        project.budget = req.body.budget || project.budget;
        project.skillsRequired = req.body.skillsRequired || project.skillsRequired;
        // Optionally allow status change if needed (e.g., from 'open' to 'closed')
        project.status = req.body.status || project.status;


        const updatedProject = await project.save();
        res.json(updatedProject);
    } else {
        res.status(404);
        throw new Error('Project not found');
    }
});

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private/Client
const deleteProject = asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);

    if (project) {
        // Check if the project belongs to the logged-in client
        if (project.client.toString() !== req.user._id.toString()) {
            res.status(401);
            throw new Error('User not authorized to delete this project');
        }

        await Project.deleteOne({ _id: project._id });
        res.json({ message: 'Project removed' });
    } else {
        res.status(404);
        throw new Error('Project not found');
    }
});

export {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};