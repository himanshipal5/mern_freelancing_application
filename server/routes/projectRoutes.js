import express from 'express';
import {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js'; // To protect client-only routes

const router = express.Router();

// Public route to get all projects (for browsing)
router.route('/').get(getProjects);

// Authenticated routes (clients only)
router.route('/')
    .post(protect, createProject); // Client posts a new project

router.route('/:id')
    .get(getProjectById) // Public or authenticated to view details
    .put(protect, updateProject) // Client updates their project
    .delete(protect, deleteProject); // Client deletes their project

export default router;