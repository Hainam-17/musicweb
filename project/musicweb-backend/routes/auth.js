const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Song = require('../models/Song');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const passport = require('../config/passport');
const { sendPasswordResetEmail, sendWelcomeEmail } = require('../config/email');
const router = express.Router();

// Log khi load routes
console.log('✅ Loading auth routes...');

// ====================
// Đăng ký
// ====================
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'Email đã tồn tại' });
    }

    user = new User({
      username,
      email,
      password: await bcrypt.hash(password, 10),
      role: 'user',
    });

    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    res.status(201).json({
      token,
      user: { _id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error('Register error:', error.message, error.stack);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ====================
// Đăng nhập
// ====================
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    res.json({
      token,
      user: { _id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error('Login error:', error.message, error.stack);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ====================
// Lấy thông tin người dùng hiện tại
// ====================
router.get('/me', authMiddleware, async (req, res) => {
  try {
    console.log('GET /me - User ID:', req.user.id);
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('favorites', 'title artist');

    if (!user) {
      return res.status(404).json({ message: 'Người dùng không tồn tại' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get user profile error:', error.message, error.stack);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ====================
// Đăng xuất
// ====================
router.post('/logout', authMiddleware, async (req, res) => {
  try {
    res.json({ message: 'Đăng xuất thành công' });
  } catch (error) {
    console.error('Logout error:', error.message, error.stack);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ====================
// Quản lý người dùng (admin)
// ====================
router.get('/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error.message, error.stack);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

router.patch('/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Người dùng không tồn tại' });
    }
    res.json(user);
  } catch (error) {
    console.error('Update user role error:', error.message, error.stack);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

router.delete('/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Người dùng không tồn tại' });
    }
    res.json({ message: 'Xóa người dùng thành công' });
  } catch (error) {
    console.error('Delete user error:', error.message, error.stack);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ====================
// ❤️ Favorites - Add
// ====================
router.post('/favorites/:songId', authMiddleware, async (req, res) => {
  try {
    const { songId } = req.params;
    console.log(`POST /favorites/:songId - songId=${songId}, userId=${req.user.id}`);
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Người dùng không tồn tại' });
    }

    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ message: 'Bài hát không tồn tại' });
    }

    if (!user.favorites.includes(songId)) {
      user.favorites.push(songId);
      await user.save();
      console.log(`Favorite added: songId=${songId}`);
      res.json({ message: 'Đã thêm bài hát vào yêu thích', favorites: user.favorites });
    } else {
      console.log(`Song already in favorites: songId=${songId}`);
      res.json({ message: 'Bài hát đã có trong yêu thích' });
    }
  } catch (error) {
    console.error('Add favorite error:', error.message, error.stack);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ====================
// ❤️ Favorites - Remove
// ====================
router.delete('/favorites/:songId', authMiddleware, async (req, res) => {
  try {
    const { songId } = req.params;
    console.log(`DELETE /favorites/:songId - songId=${songId}, userId=${req.user.id}`);
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Người dùng không tồn tại' });
    }

    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ message: 'Bài hát không tồn tại' });
    }

    const initialFavorites = user.favorites.length;
    user.favorites = user.favorites.filter((id) => id.toString() !== songId);
    const finalFavorites = user.favorites.length;
    await user.save();
    console.log(`Favorite removed: songId=${songId}, favorites before: ${initialFavorites}, after: ${finalFavorites}`);
    res.json({ message: 'Đã xóa bài hát khỏi yêu thích', favorites: user.favorites });
  } catch (error) {
    console.error('Remove favorite error:', error.message, error.stack);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// OAuth Routes 
// Google OAuth
router.get('/google', passport.authenticate('google', { 
  scope: ['profile', 'email'],
  session: false
}));

// Google OAuth Callback 
router.get('/google/callback', 
  passport.authenticate('google', { 
    failureRedirect: 'http://localhost:5173/login?error=oauth_failed',
    session: false
  }),
  async (req, res) => {
    try {
      const user = req.user;
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '24h', // ✅ Tăng thời gian token
      });

      // Send welcome email for new users
      if (user.googleId && !user.password) {
        sendWelcomeEmail(user.email, user.username);
      }

      // ✅ FIX: Redirect đến Vue.js OAuth success page
      const userData = encodeURIComponent(JSON.stringify({
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }));
      
      const redirectUrl = `http://localhost:5173/oauth-success?token=${token}&user=${userData}`;
      
      console.log('✅ Google OAuth successful, redirecting to:', redirectUrl);
      res.redirect(redirectUrl);

    } catch (error) {
      console.error('❌ Google OAuth callback error:', error);
      res.redirect('http://localhost:5173/login?error=oauth_failed');
    }
  }
);

// Facebook OAuth
router.get('/facebook', passport.authenticate('facebook', { 
  scope: ['email'],
  session: false
}));

// Facebook OAuth Callback 
router.get('/facebook/callback',
  passport.authenticate('facebook', { 
    failureRedirect: 'http://localhost:5173/login?error=oauth_failed',
    session: false
  }),
  async (req, res) => {
    try {
      const user = req.user;
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '24h', // ✅ Tăng thời gian token
      });

      // Send welcome email for new users
      if (user.facebookId && !user.password) {
        sendWelcomeEmail(user.email, user.username);
      }

      // ✅ FIX: Redirect đến Vue.js OAuth success page
      const userData = encodeURIComponent(JSON.stringify({
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }));
      
      const redirectUrl = `http://localhost:5173/oauth-success?token=${token}&user=${userData}`;
      
      console.log('✅ Facebook OAuth successful, redirecting to:', redirectUrl);
      res.redirect(redirectUrl);

    } catch (error) {
      console.error('❌ Facebook OAuth callback error:', error);
      res.redirect('http://localhost:5173/login?error=oauth_failed');
    }
  }
);

// Apple OAuth
router.get('/apple', passport.authenticate('apple', {
  session: false
}));

// Apple OAuth Callback 





router.post('/apple/callback',
  passport.authenticate('apple', { 
    failureRedirect: 'http://localhost:5173/login?error=oauth_failed',
    session: false
  }),
  async (req, res) => {
    try {
      const user = req.user;
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '24h', // ✅ Tăng thời gian token
      });

      // Send welcome email for new users
      if (user.appleId && !user.password) {
        sendWelcomeEmail(user.email, user.username);
      }

      // ✅ FIX: Redirect đến Vue.js OAuth success page
      const userData = encodeURIComponent(JSON.stringify({
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }));
      
      const redirectUrl = `http://localhost:5173/oauth-success?token=${token}&user=${userData}`;
      
      console.log('✅ Apple OAuth successful, redirecting to:', redirectUrl);
      res.redirect(redirectUrl);

    } catch (error) {
      console.error('❌ Apple OAuth callback error:', error);
      res.redirect('http://localhost:5173/login?error=oauth_failed');
    }
  }
);

// Request password reset
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  
  try {
    console.log('📧 Forgot password request for email:', email);
    
    const user = await User.findOne({ email });
    
    // ✅ PRODUCTION SECURITY: Always return same message
    const successMessage = 'Nếu email tồn tại trong hệ thống, hướng dẫn khôi phục sẽ được gửi đến email của bạn.';
    
    if (!user) {
      return res.json({ 
        success: true,
        message: successMessage
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000;
    
    await user.save();

    // ✅ GỬI EMAIL THẬT 
    console.log('🔧 Attempting to send password reset email...');
    const emailSent = await sendPasswordResetEmail(email, resetToken);
    
    if (emailSent) {
      console.log('✅ Password reset email sent successfully');
    } else {
      console.log('❌ Failed to send password reset email');
      // Vẫn trả về success để bảo mật
    }

    res.json({ 
      success: true,
      message: successMessage
    });

  } catch (error) {
    console.error('❌ Forgot password error:', error);
    
    res.status(500).json({ 
      success: false,
      error: 'Hệ thống đang bận. Vui lòng thử lại sau.'
    });
  }
});

// Reset password with token
router.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;
  
  try {
    console.log('🔄 Reset password request for token:', token);
    
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ 
        message: 'Token không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu khôi phục mật khẩu mới.' 
      });
    }

    // Validate new password
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ 
        message: 'Mật khẩu mới phải có ít nhất 6 ký tự' 
      });
    }

    // Update password
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    
    await user.save();

    console.log('✅ Password reset successfully for user:', user.email);
    
    res.json({ 
      message: 'Mật khẩu đã được đặt lại thành công. Bạn có thể đăng nhập với mật khẩu mới.' 
    });
  } catch (error) {
    console.error('❌ Reset password error:', error.message, error.stack);
    res.status(500).json({ 
      message: 'Lỗi server khi đặt lại mật khẩu' 
    });
  }
});

// Verify reset token
router.get('/verify-reset-token/:token', async (req, res) => {
  const { token } = req.params;
  
  try {
    console.log('🔍 Verifying reset token:', token);
    
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ 
        message: 'Token không hợp lệ hoặc đã hết hạn' 
      });
    }

    res.json({ 
      message: 'Token hợp lệ',
      email: user.email 
    });
  } catch (error) {
    console.error('❌ Verify reset token error:', error.message, error.stack);
    res.status(500).json({ 
      message: 'Lỗi server khi xác thực token' 
    });
  }
});

module.exports = router;