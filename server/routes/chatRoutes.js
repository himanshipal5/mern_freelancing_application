import express from 'express';
import { getChatHistory } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Only authenticated users can view chat history
router.route('/:projectId').get(protect, getChatHistory);

export default router;