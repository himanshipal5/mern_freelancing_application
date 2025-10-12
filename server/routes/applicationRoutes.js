import express from 'express';
import {
    submitApplication,
    getProjectApplications,
    updateApplicationStatus
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Route for freelancers to submit an application
router.route('/').post(protect, submitApplication);

// Route for clients to view applications for a specific project
router.route('/:projectId').get(protect, getProjectApplications);

// Route for clients to accept/reject an application
router.route('/:id/status').put(protect, updateApplicationStatus);

export default router;