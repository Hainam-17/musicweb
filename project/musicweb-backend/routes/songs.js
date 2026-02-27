const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Song = require('../models/Song');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// ========================
// 📌 Cấu hình multer
// ========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

// ========================
// 📌 Upload bài hát
// ========================
router.post(
  '/upload',
  authMiddleware,
  upload.fields([{ name: 'file' }, { name: 'coverImage' }]),
  async (req, res) => {
    try {
      const { title, artist, duration } = req.body;
      if (!req.files || !req.files['file']) {
        return res.status(400).json({ message: 'Thiếu file bài hát' });
      }

      const audioFile = req.files['file'][0];
      const coverFile = req.files['coverImage'] ? req.files['coverImage'][0] : null;

      if (!title || !artist || !duration) {
        return res.status(400).json({ message: 'Thiếu thông tin bắt buộc (title, artist, duration)' });
      }

      const song = new Song({
        title,
        artist,
        filePath: audioFile.filename,
        coverImage: coverFile ? coverFile.filename : null,
        duration: parseFloat(duration),
        uploadedBy: req.user.id,
      });

      await song.save();

      res.status(201).json({
        ...song._doc,
        url: `/uploads/${audioFile.filename}`,
        cover: coverFile ? `/uploads/${coverFile.filename}` : null,
      });
    } catch (error) {
      console.error('Upload song error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// ========================
// 📌 Search songs - Optimized & Production Ready
// ========================
router.get("/search", async (req, res) => {
  try {
    const {
      q = "",           // Từ khóa tìm kiếm
      genre = "all",    // Lọc theo thể loại
      sort = "latest",  // Kiểu sắp xếp: latest | popular | duration
      page = 1,
      limit = 20
    } = req.query;

    // Làm sạch input
    const cleanQuery = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // escape regex
    const filter = {};

    // 🔍 Tìm kiếm toàn văn
    if (cleanQuery) {
      filter.$or = [
        { title: { $regex: cleanQuery, $options: "i" } },
        { artist: { $regex: cleanQuery, $options: "i" } },
        { album: { $regex: cleanQuery, $options: "i" } },
        { genre: { $regex: cleanQuery, $options: "i" } }
      ];
    }

    // 🎧 Lọc theo thể loại
    if (genre && genre !== "all") {
      filter.genre = { $regex: genre, $options: "i" };
    }

    // ⚙️ Sắp xếp linh hoạt
    let sortOption = { createdAt: -1 }; // mặc định: mới nhất
    if (sort === "popular") sortOption = { playCount: -1 };
    if (sort === "duration") sortOption = { duration: -1 };

    // 📄 Pagination an toàn
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(Math.max(1, parseInt(limit) || 20), 50);
    const skip = (pageNum - 1) * limitNum;

    // 🧩 Query song
    const [songs, total] = await Promise.all([
      Song.find(filter)
        .populate("uploadedBy", "username email")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Song.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    // 🕒 Format duration & file path
    const result = songs.map(song => ({
      id: song._id,
      title: song.title,
      artist: song.artist,
      album: song.album,
      genre: song.genre,
      duration: song.duration,
      durationFormatted: formatDuration(song.duration),
      url: `/uploads/${song.filePath}`,
      cover: song.coverImage ? `/uploads/${song.coverImage}` : '/uploads/default-cover.jpg',
      playCount: song.playCount || 0,
      uploadedBy: song.uploadedBy ? {
        id: song.uploadedBy._id,
        username: song.uploadedBy.username,
        email: song.uploadedBy.email
      } : null,
      createdAt: song.createdAt
    }));

    // ✅ Response đẹp và chuẩn
    res.json({
      success: true,
      queryInfo: {
        q: cleanQuery,
        genre,
        sort,
        totalResults: total
      },
      pagination: {
        currentPage: pageNum,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1
      },
      data: result
    });

  } catch (error) {
    console.error("❌ Search songs error:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tìm kiếm",
      error: error.message
    });
  }
});

// ========================
// 📌 Lấy danh sách bài hát (có filter)
// ========================
router.get('/', async (req, res) => {
  try {
    const { uploadedBy, query } = req.query;
    const filter = {};

    if (uploadedBy) {
      filter.uploadedBy = uploadedBy;
    }

    if (query) {
      filter.$or = [
        { title: { $regex: query, $options: "i" } },
        { artist: { $regex: query, $options: "i" } }
      ];
    }

    const songs = await Song.find(filter).populate("uploadedBy", "username email");

    const result = songs.map(song => ({
      ...song._doc,
      url: `/uploads/${song.filePath}`,
      cover: song.coverImage ? `/uploads/${song.coverImage}` : null,
    }));

    res.json(result);
  } catch (error) {
    console.error("Get songs error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ========================
// 📌 Xóa bài hát
// ========================
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ message: "Không tìm thấy bài hát" });
    }

    // Debug thông tin
    console.log('Request User:', req.user);
    console.log('Song UploadedBy:', song.uploadedBy);
    console.log('User Role:', req.user.role);
    console.log('User ID:', req.user.id);

    // Kiểm tra quyền: chỉ admin hoặc chính chủ được xóa
    if (req.user.role !== 'admin' && song.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({ 
        message: "Bạn không có quyền xóa bài hát này",
        debug: {
          userRole: req.user.role,
          userId: req.user.id,
          songUploadedBy: song.uploadedBy
        }
      });
    }

    // Xóa file vật lý
    const basePath = path.join(__dirname, '..', 'uploads');
    if (song.filePath) {
      const filePath = path.join(basePath, song.filePath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      } else {
        console.warn(`File not found: ${filePath}`);
      }
    }
    if (song.coverImage) {
      const coverPath = path.join(basePath, song.coverImage);
      if (fs.existsSync(coverPath)) {
        fs.unlinkSync(coverPath);
      } else {
        console.warn(`Cover image not found: ${coverPath}`);
      }
    }

    await Song.findByIdAndDelete(req.params.id);
    res.json({ message: "Đã xóa bài hát" });
  } catch (error) {
    console.error("Delete song error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;