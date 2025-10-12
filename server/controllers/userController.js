import asyncHandler from 'express-async-handler';
import User from '../models/User.js'; 
import generateToken from '../utils/generateToken.js'; 

const registerUser = asyncHandler(async (req, res) => {
  // Destructure fields from the request body
  const { name, email, password, accountType } = req.body;

  
  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email.');
  }

  const user = await User.create({
    name,
    email,
    password, 
    accountType: accountType || 'client', // Default to client
  });
  if (user) {
   
    console.log(`[REGISTRATION SUCCESS] User created: ${user.email}`); 
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      accountType: user.accountType,
      token: generateToken(user._id), // Generate the JWT token
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data received.');
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  //  Find user in the database by email
  const user = await User.findOne({ email });

  // 2Check if user exists AND if password matches
  if (user && (await user.matchPassword(password))) {
    
   
    console.log(`[LOGIN SUCCESS] User: ${user.email}`);
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      accountType: user.accountType,
      token: generateToken(user._id), // Send new token on successful login
    });
  } else {
 
    if (user) {
        console.log(`[LOGIN FAILED] Password mismatch for user: ${email}`);
    } else {
        console.log(`[LOGIN FAILED] User not found for email: ${email}`);
    }
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

export { registerUser, loginUser };