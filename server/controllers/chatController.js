import Chat from '../models/Chat.js';
import asyncHandler from 'express-async-handler';

// @desc    Get all messages for a specific project
// @route   GET /api/chat/:projectId
// @access  Private
const getChatHistory = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    // Find all messages for the project, sorted by timestamp
    const messages = await Chat.find({ project: projectId })
        .populate("sender", "name accountType") // Populate the user's name and role
        .sort({ createdAt: 1 }); // Sort in ascending order

    res.json(messages);
});

export { getChatHistory };