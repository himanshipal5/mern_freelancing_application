

import express from 'express';
const router = express.Router();

// 1. IMPORT both controller functions
import { registerUser, loginUser } from '../controllers/userController.js'; 
import { protect } from '../middleware/authMiddleware.js'; 
// POST /api/users/register
router.route('/register').post(registerUser);

// 2. DEFINE the login route
// POST /api/users/login
router.post('/login', loginUser); 

//  NEW PROTECTED ROUTE FOR TESTING
// GET /api/users/profile
router.route('/profile').get(protect, (req, res) => {
  // If 'protect' succeeds, req.user holds the user data
  res.json(req.user);
});

export default router;