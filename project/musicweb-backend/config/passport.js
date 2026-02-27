const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const AppleStrategy = require('passport-apple').Strategy;
const User = require('../models/User');

// ========================
// ✅ SERIALIZATION
// ========================

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    console.error('❌ Deserialize User Error:', error);
    done(error, null);
  }
});

// ========================
// ✅ GOOGLE OAUTH STRATEGY
// ========================

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || "/api/auth/google/callback",
    passReqToCallback: true,
    scope: ['profile', 'email']
  }, async (req, accessToken, refreshToken, profile, done) => {
    try {
      console.log('🔑 Google OAuth Profile received:', profile.id);
      
      // Validate required profile data
      if (!profile.emails || !profile.emails[0]) {
        return done(new Error('Email is required for Google OAuth'), null);
      }

      // Check if user already exists with this Google ID
      let user = await User.findOne({ googleId: profile.id });
      
      if (user) {
        console.log('✅ Existing Google user found:', user.email);
        return done(null, user);
      }
      
      // Check if user exists with same email
      user = await User.findOne({ email: profile.emails[0].value.toLowerCase() });
      
      if (user) {
        // Link Google account to existing user
        console.log('✅ Linking Google to existing user:', user.email);
        user.googleId = profile.id;
        user.avatar = profile.photos[0]?.value;
        user.isVerified = true; // OAuth users are verified
        await user.save();
        return done(null, user);
      }
      
      // Create new user with validation
      const username = profile.displayName || profile.emails[0].value.split('@')[0];
      
      user = new User({
        username: username.substring(0, 50), // Limit username length
        email: profile.emails[0].value.toLowerCase(),
        googleId: profile.id,
        avatar: profile.photos[0]?.value,
        role: 'user',
        isVerified: true
      });
      
      await user.save();
      console.log('✅ New Google OAuth user created:', user.email);
      done(null, user);
    } catch (error) {
      console.error('❌ Google OAuth Error:', error);
      done(error, null);
    }
  }));
} else {
  console.warn('⚠️ Google OAuth not configured - missing client ID or secret');
}

// ========================
// ✅ FACEBOOK OAUTH STRATEGY (CONDITIONAL)
// ========================

// Chỉ khởi tạo Facebook strategy nếu có đủ config
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: process.env.FACEBOOK_CALLBACK_URL || "/api/auth/facebook/callback",
    profileFields: ['id', 'emails', 'name', 'picture.type(large)'],
    passReqToCallback: true
  }, async (req, accessToken, refreshToken, profile, done) => {
    try {
      console.log('🔑 Facebook OAuth Profile received:', profile.id);
      
      // Validate profile data
      if (!profile.emails || !profile.emails[0]) {
        return done(new Error('Email is required for Facebook OAuth'), null);
      }

      // Check if user already exists with this Facebook ID
      let user = await User.findOne({ facebookId: profile.id });
      
      if (user) {
        return done(null, user);
      }
      
      // Check if user exists with same email
      user = await User.findOne({ email: profile.emails[0].value.toLowerCase() });
      
      if (user) {
        // Link Facebook account to existing user
        user.facebookId = profile.id;
        user.avatar = profile.photos && profile.photos[0] ? profile.photos[0].value : null;
        user.isVerified = true;
        await user.save();
        return done(null, user);
      }
      
      // Create new user with validation
      const email = profile.emails[0].value.toLowerCase();
      const username = profile.displayName || email.split('@')[0];
      
      user = new User({
        username: username.substring(0, 50),
        email: email,
        facebookId: profile.id,
        avatar: profile.photos && profile.photos[0] ? profile.photos[0].value : null,
        role: 'user',
        isVerified: true
      });
      
      await user.save();
      console.log('✅ New Facebook OAuth user created:', user.email);
      done(null, user);
    } catch (error) {
      console.error('❌ Facebook OAuth Error:', error);
      done(error, null);
    }
  }));
} else {
  console.warn('⚠️ Facebook OAuth not configured - missing app ID or secret');
}

// ========================
// ✅ APPLE OAUTH STRATEGY (CONDITIONAL)
// ========================

// Chỉ khởi tạo Apple strategy nếu có đủ config
if (process.env.APPLE_CLIENT_ID && process.env.APPLE_TEAM_ID && process.env.APPLE_KEY_ID) {
  passport.use(new AppleStrategy({
    clientID: process.env.APPLE_CLIENT_ID,
    teamID: process.env.APPLE_TEAM_ID,
    keyID: process.env.APPLE_KEY_ID,
    privateKeyString: process.env.APPLE_PRIVATE_KEY,
    callbackURL: process.env.APPLE_CALLBACK_URL || "/api/auth/apple/callback",
    passReqToCallback: false
  }, async (accessToken, refreshToken, idToken, profile, done) => {
    try {
      console.log('🔑 Apple OAuth Profile received:', profile.id);
      
      // Check if user already exists with this Apple ID
      let user = await User.findOne({ appleId: profile.id });
      
      if (user) {
        return done(null, user);
      }
      
      // Check if user exists with same email
      if (profile.email) {
        user = await User.findOne({ email: profile.email.toLowerCase() });
        
        if (user) {
          // Link Apple account to existing user
          user.appleId = profile.id;
          user.isVerified = true;
          await user.save();
          return done(null, user);
        }
      }
      
      // Create new user with validation
      const username = profile.name ? 
        `${profile.name.firstName || ''} ${profile.name.lastName || ''}`.trim() : 
        profile.email ? profile.email.split('@')[0] : `user_${profile.id}`;
      
      user = new User({
        username: username.substring(0, 50),
        email: profile.email || `${profile.id}@apple.com`,
        appleId: profile.id,
        role: 'user',
        isVerified: true
      });
      
      await user.save();
      console.log('✅ New Apple OAuth user created:', user.email);
      done(null, user);
    } catch (error) {
      console.error('❌ Apple OAuth Error:', error);
      done(error, null);
    }
  }));
} else {
  console.warn('⚠️ Apple OAuth not configured - missing required configuration');
}

// ========================
// ✅ SECURITY VALIDATION
// ========================

// Middleware để validate OAuth state (chống CSRF)
passport.validateOAuthState = (req, res, next) => {
  if (req.query.state !== req.session.oauthState) {
    return res.status(400).json({ error: 'Invalid OAuth state' });
  }
  next();
};

// Generate secure state for OAuth
passport.generateOAuthState = () => {
  return require('crypto').randomBytes(16).toString('hex');
};

module.exports = passport;