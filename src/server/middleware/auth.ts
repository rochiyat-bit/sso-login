import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../../database';

// Middleware to check if user is authenticated
export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }

  res.status(401).json({
    success: false,
    message: 'Authentication required'
  });
}

// Middleware to verify JWT token
export async function verifyToken(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '') ||
                  req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    // Check if session exists and is valid
    const session = await query(
      'SELECT * FROM user_sessions WHERE user_id = $1 AND expires_at > CURRENT_TIMESTAMP',
      [decoded.userId]
    );

    if (session.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    // Get user details
    const user = await query(
      'SELECT id, email, name, avatar, google_id FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (user.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    req.user = user.rows[0];
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    console.error('Token verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

// Middleware to log user actions
export async function auditLog(action: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user as any;
      if (user) {
        await query(
          `INSERT INTO audit_logs (user_id, action, ip_address, user_agent, details)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            user.id,
            action,
            req.ip,
            req.headers['user-agent'],
            JSON.stringify({
              method: req.method,
              path: req.path,
              body: req.body
            })
          ]
        );
      }
    } catch (error) {
      console.error('Audit log error:', error);
      // Don't block the request if audit logging fails
    }
    next();
  };
}

// Rate limiting per user
export function userRateLimit(maxRequests: number, windowMs: number) {
  const userRequests = new Map<string, { count: number; resetTime: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;
    if (!user) return next();

    const now = Date.now();
    const userLimit = userRequests.get(user.id);

    if (!userLimit || now > userLimit.resetTime) {
      userRequests.set(user.id, {
        count: 1,
        resetTime: now + windowMs
      });
      return next();
    }

    if (userLimit.count >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later'
      });
    }

    userLimit.count++;
    next();
  };
}
