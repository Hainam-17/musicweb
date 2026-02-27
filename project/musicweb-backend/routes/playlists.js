const express = require('express');
const Playlist = require('../models/Playlist');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

console.log('✅ Loading playlist routes...');

// Tạo playlist
router.post('/', authMiddleware, async (req, res) => {
  const { name, songs } = req.body;
  try {
    const playlist = new Playlist({
      name,
      user: req.user.id,
      songs: songs || [],
    });

    await playlist.save();

    // trả về đúng format để FE dễ xử lý
    res.status(201).json({ playlist });
  } catch (error) {
    console.error('Create playlist error:', error.message, error.stack);
    res.status(500).json({ message: 'Server error' });
  }
});


// Lấy danh sách playlist của người dùng
router.get('/', authMiddleware, async (req, res) => {
  try {
    console.log(`GET /playlists - userId=${req.user.id}`);
    const playlists = await Playlist.find({ user: req.user.id }).populate('songs');
    res.json(playlists);
  } catch (error) {
    console.error('Get playlists error:', error.message, error.stack);
    res.status(500).json({ message: 'Server error' });
  }
});

// Thêm bài hát vào playlist
router.post('/:playlistId/songs', authMiddleware, async (req, res) => {
  try {
    const { songId } = req.body;
    console.log(`POST /playlists/:playlistId/songs - playlistId=${req.params.playlistId}, songId=${songId}, userId=${req.user.id}`);
    const playlist = await Playlist.findOne({ _id: req.params.playlistId, user: req.user.id });
    if (!playlist) {
      return res.status(404).json({ message: 'Playlist không tồn tại' });
    }

    if (!playlist.songs.includes(songId)) {
      playlist.songs.push(songId);
      await playlist.save();
    }

    res.json({ message: 'Đã thêm bài hát vào playlist', playlist });
  } catch (error) {
    console.error('Add to playlist error:', error.message, error.stack);
    res.status(500).json({ message: 'Server error' });
  }
});

// Xóa bài hát khỏi playlist
router.delete('/:playlistId/songs/:songId', authMiddleware, async (req, res) => {
  try {
    const { playlistId, songId } = req.params;
    console.log(`DELETE /playlists/:playlistId/songs/:songId - playlistId=${playlistId}, songId=${songId}, userId=${req.user.id}`);
    const playlist = await Playlist.findOne({ _id: playlistId, user: req.user.id });
    if (!playlist) {
      return res.status(404).json({ message: 'Playlist không tồn tại' });
    }

    playlist.songs = playlist.songs.filter((s) => s.toString() !== songId);
    await playlist.save();

    res.json({ message: 'Đã xóa bài hát khỏi playlist', playlist });
  } catch (error) {
    console.error('Remove from playlist error:', error.message, error.stack);
    res.status(500).json({ message: 'Server error' });
  }
});

// Xóa playlist
router.delete('/:playlistId', authMiddleware, async (req, res) => {
  try {
    const { playlistId } = req.params;
    console.log(`DELETE /playlists/:playlistId - playlistId=${playlistId}, userId=${req.user.id}`);
    const playlist = await Playlist.findOneAndDelete({ _id: playlistId, user: req.user.id });
    if (!playlist) {
      return res.status(404).json({ message: 'Playlist không tồn tại' });
    }

    res.json({ message: 'Xóa playlist thành công', playlist });
  } catch (error) {
    console.error('Delete playlist error:', error.message, error.stack);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;