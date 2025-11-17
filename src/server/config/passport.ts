import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { query } from '../../database';
import { User } from '../../types';

// Configure Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL!,
      scope: ['profile', 'email']
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user exists
        const existingUser = await query(
          'SELECT * FROM users WHERE google_id = $1',
          [profile.id]
        );

        if (existingUser.rows.length > 0) {
          // Update last login
          const updatedUser = await query(
            'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
            [existingUser.rows[0].id]
          );

          // Log audit
          await query(
            'INSERT INTO audit_logs (user_id, action, details) VALUES ($1, $2, $3)',
            [updatedUser.rows[0].id, 'LOGIN', JSON.stringify({ method: 'google_oauth' })]
          );

          return done(null, updatedUser.rows[0]);
        }

        // Create new user
        const email = profile.emails?.[0]?.value;
        const name = profile.displayName;
        const avatar = profile.photos?.[0]?.value;

        if (!email) {
          return done(new Error('Email not provided by Google'), undefined);
        }

        const newUser = await query(
          `INSERT INTO users (email, name, avatar, google_id, last_login)
           VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
           RETURNING *`,
          [email, name, avatar, profile.id]
        );

        // Log audit
        await query(
          'INSERT INTO audit_logs (user_id, action, details) VALUES ($1, $2, $3)',
          [newUser.rows[0].id, 'REGISTER', JSON.stringify({ method: 'google_oauth' })]
        );

        return done(null, newUser.rows[0]);
      } catch (error) {
        console.error('Error in Google OAuth strategy:', error);
        return done(error as Error, undefined);
      }
    }
  )
);

// Serialize user for session
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id: string, done) => {
  try {
    const result = await query('SELECT * FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return done(new Error('User not found'), null);
    }
    done(null, result.rows[0]);
  } catch (error) {
    done(error, null);
  }
});

export default passport;
