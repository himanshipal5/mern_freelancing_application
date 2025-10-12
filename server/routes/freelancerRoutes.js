import express from 'express';
import {
    getFreelancers,
    getFreelancerById,
    updateFreelancerProfile,
} from '../controllers/freelancerController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(getFreelancers);
router.route('/profile').put(protect, updateFreelancerProfile);
router.route('/:id').get(getFreelancerById);

export default router;