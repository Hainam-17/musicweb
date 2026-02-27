// ✅ DÒNG ĐẦU TIÊN: Load environment variables
require('dotenv').config();

// ✅ DEBUG: Kiểm tra môi trường NGAY SAU KHI LOAD .env
console.log('🔧 ========== ENVIRONMENT DEBUG ==========');
console.log('🔧 NODE_ENV:', process.env.NODE_ENV || 'Not set');
console.log('🔧 EMAIL_USER:', process.env.EMAIL_USER ? '✅ Set' : '❌ Not set');
console.log('🔧 EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '✅ Set' : '❌ Not set');
console.log('🔧 =======================================');

const express = require('express');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const connectDB = require('./config/db');
const passport = require('./config/passport');
const authRoutes = require('./routes/auth');
const songRoutes = require('./routes/songs');
const playlistRoutes = require('./routes/playlists');
const commentRoutes = require('./routes/comments');

// ✅ THÊM CÁC MIDDLEWARE BẢO MẬT
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const xssClean = require('xss-clean');
const compression = require('compression');

// Thêm import cho bcrypt và User
const bcrypt = require('bcryptjs');
const User = require('./models/User'); // ✅ THÊM IMPORT USER MODEL

const app = express();

// ========================
// ✅ MIDDLEWARE CƠ BẢN TRƯỚC
// ========================

// Middleware CORS - ĐẶT TRƯỚC HELMET
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Range'],
  exposedHeaders: ['Content-Range', 'Content-Length', 'Accept-Ranges']
}));

// Custom CORS middleware cho static files - FIX LỖI QUAN TRỌNG
app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Range, Content-Type, Authorization');
  res.header('Access-Control-Expose-Headers', 'Content-Range, Content-Length, Accept-Ranges');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  next();
});

// ========================
// ✅ MIDDLEWARE BẢO MẬT 
// ========================

// 1. Helmet - Bảo mật HTTP headers 
if (process.env.NODE_ENV === 'production') {
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https:", "http:"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https:"],
        imgSrc: ["'self'", "data:", "https:", "http:", "blob:"],
        mediaSrc: ["'self'", "data:", "https:", "http:", "blob:"],
        connectSrc: ["'self'", "http://localhost:5173", "http://localhost:3000", "http://localhost:5000"],
        fontSrc: ["'self'", "https:", "data:"],
        objectSrc: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" }
  }));
} else {
  // Development: Tạm thời disable một số tính năng gây lỗi
  app.use(helmet({
    contentSecurityPolicy: false, // Tắt CSP trong development
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false
  }));
}

// 2. Compression - Nén response
app.use(compression());

// 3. Chống NoSQL Injection
app.use(mongoSanitize());

// 4. Chống Parameter Pollution
app.use(hpp());

// 5. Chống XSS Attacks
app.use(xssClean());

// Thêm middleware log tất cả requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url} - Headers: Authorization = ${req.headers.authorization ? 'Present' : 'Missing'}`);
  next();
});

// Hàm tạo admin mặc định
async function createDefaultAdmin() {
  try {
    const adminEmail = "admin@musicweb.com";
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash("admin123", 10);

      const adminUser = new User({
        username: "Super Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
      });

      await adminUser.save();
      console.log("✅ Default admin created:", adminEmail, "password: admin123");
    } else {
      console.log("ℹ️ Admin already exists:", adminEmail);
    }
  } catch (err) {
    console.error("❌ Error creating default admin:", err);
  }
}

// Kết nối MongoDB
connectDB().then(() => {
  createDefaultAdmin();
}).catch((err) => {
  console.error("❌ MongoDB connection error:", err);
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Security headers bổ sung
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ✅ STATIC FILES VỚI CORS HEADERS - FIX QUAN TRỌNG
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res, path) => {
    // Set CORS headers cho static files
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Content-Length, Accept-Ranges');
    
    // Set cache control
    res.setHeader('Cache-Control', 'public, max-age=3600');
    
    // Set proper content types
    if (path.endsWith('.mp3') || path.endsWith('.wav') || path.endsWith('.ogg')) {
      res.setHeader('Content-Type', 'audio/mpeg');
    } else if (path.endsWith('.png')) {
      res.setHeader('Content-Type', 'image/png');
    } else if (path.endsWith('.jpg') || path.endsWith('.jpeg')) {
      res.setHeader('Content-Type', 'image/jpeg');
    } else if (path.endsWith('.gif')) {
      res.setHeader('Content-Type', 'image/gif');
    }
    
    // Cho phép range requests (quan trọng cho audio/video)
    res.setHeader('Accept-Ranges', 'bytes');
  }
}));

// Session middleware for OAuth
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // Chỉ secure trong production
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// ========================
// ✅ ROUTES
// ========================

console.log('✅ Mounting routes...');
try {
  app.use('/api/auth', authRoutes);
  console.log('✅ Mounted /api/auth');
  app.use('/api/songs', songRoutes);
  console.log('✅ Mounted /api/songs');
  app.use('/api/playlists', playlistRoutes);
  console.log('✅ Mounted /api/playlists');
  app.use('/api/comments', commentRoutes);
  console.log('✅ Mounted /api/comments');
} catch (err) {
  console.error('❌ Error mounting routes:', err);
}

// ========================
// ✅ ERROR HANDLING
// ========================

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

// Global Error Handler
app.use((error, req, res, next) => {
  console.error('🚨 Global Error Handler:', error);
  
  // Không leak thông tin error chi tiết trong production
  if (process.env.NODE_ENV === 'production') {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Something went wrong!'
    });
  }
  
  res.status(500).json({
    error: error.message,
    stack: error.stack
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));