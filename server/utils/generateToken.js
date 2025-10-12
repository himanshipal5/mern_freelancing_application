import jwt from 'jsonwebtoken';
import 'dotenv/config'; // To ensure we can access process.env.JWT_SECRET

/**
 * Generates a JSON Web Token (JWT) for a given user ID.
 * This token is used to keep the user authenticated for 30 days.
 * * @param {string} id - The MongoDB ObjectID of the user.
 * @returns {string} The signed JWT token.
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d', // Token will be valid for 30 days
  });
};

export default generateToken;
