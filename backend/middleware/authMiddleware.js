const jwt = require('jsonwebtoken');

// Checks the JWT on every protected route
module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Header must look like: Authorization: Bearer <token>
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token, access denied' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id; // used by controllers to scope queries
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};