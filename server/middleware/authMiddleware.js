// server/middleware/authMiddleware.js (Complete File Content)

import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import 'dotenv/config'; // Loads JWT_SECRET

const protect = asyncHandler(async (req, res, next) => {
  let token;

  // 1. Check if the Authorization header is present AND starts with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // 2. Get token from header (split at the space, take the second element)
      token = req.headers.authorization.split(' ')[1];

      // 3. Verify the token using the secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 4. Find the user by ID and attach it to the request object (req.user)
      // We select('-password') to exclude the hashed password
      req.user = await User.findById(decoded.id).select('-password');

      // 5. Success! Move to the next function (the controller)
      next();
    } catch (error) {
      console.error(error);
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
});

export { protect };