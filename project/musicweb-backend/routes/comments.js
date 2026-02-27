const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Song = require('../models/Song');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

// ✅ Helper function đã được chuyển thành static method trong Comment model

// ✅ GET comments with full nested replies - Sử dụng static method mới
router.get("/:songId", async (req, res) => {
  try {
    const { songId } = req.params;
    const { page = 1, limit = 20, maxDepth = 5 } = req.query;

    console.log('🎯 GET Comments - Song ID:', songId, 'Page:', page, 'MaxDepth:', maxDepth);

    // Sử dụng static method mới để lấy nested comments hiệu quả
    const comments = await Comment.getNestedComments(songId, {
      page: parseInt(page),
      limit: parseInt(limit),
      maxDepth: parseInt(maxDepth)
    });

    // Comments đã được populate đầy đủ từ static method
    const populatedComments = comments;

    // Đếm tổng số comments gốc
    const totalRootComments = await Comment.countDocuments({ 
      songId, 
      parentCommentId: null,
      status: 'active'
    });

    console.log(`🎯 Sending ${populatedComments.length} comments with nested replies to frontend`);

    res.status(200).json({
      comments: populatedComments,
      total: totalRootComments,
      currentPage: Number(page),
      totalPages: Math.ceil(totalRootComments / limit),
    });
  } catch (error) {
    console.error("❌ Error fetching nested comments:", error);
    res.status(500).json({ message: "Lỗi khi tải bình luận" });
  }
});

// POST /api/comments - Tạo comment mới hoặc reply
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { songId, content, parentCommentId } = req.body;
    const userId = req.user.id;

    console.log('Creating comment:', { songId, content, parentCommentId, userId }); // Debug log

    // Validation
    if (!songId || !content) {
      return res.status(400).json({ message: 'SongId và nội dung comment là bắt buộc' });
    }

    if (content.trim().length === 0) {
      return res.status(400).json({ message: 'Nội dung comment không được để trống' });
    }

    if (content.length > 500) {
      return res.status(400).json({ message: 'Comment không được quá 500 ký tự' });
    }

    // Kiểm tra bài hát có tồn tại không
    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ message: 'Bài hát không tồn tại' });
    }

    // Nếu là reply, kiểm tra comment gốc có tồn tại không và độ sâu
    if (parentCommentId) {
      const parentComment = await Comment.findById(parentCommentId);
      if (!parentComment) {
        return res.status(404).json({ message: 'Comment gốc không tồn tại' });
      }
      if (parentComment.songId.toString() !== songId) {
        return res.status(400).json({ message: 'Comment gốc không thuộc bài hát này' });
      }
      
      // Kiểm tra độ sâu - giới hạn tối đa 10 cấp
      if (parentComment.depth >= 10) {
        return res.status(400).json({ message: 'Không thể reply quá 10 cấp' });
      }
    }

    // Tạo comment mới
    const comment = new Comment({
      songId,
      userId,
      content: content.trim(),
      parentCommentId: parentCommentId || null
    });

    await comment.save();

    // Populate user info, reactions và song info để trả về
    await comment.populate([
      { path: 'userId', select: 'username email avatar' },
      { path: 'reactions.userId', select: 'username' },
      { 
        path: 'songId', 
        populate: { path: 'uploadedBy', select: 'username _id role' }
      }
    ]);

    console.log('Comment created successfully:', comment._id); // Debug log

    res.status(201).json({
      message: parentCommentId ? 'Reply đã được thêm thành công' : 'Comment đã được thêm thành công',
      comment
    });
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ 
      message: 'Lỗi server khi tạo comment',
      error: error.message 
    });
  }
});

// ✅ DELETE /api/comments/:commentId - Xóa comment (admin, chủ bài hát, người viết)
// DELETE /api/comments/:commentId - Xóa comment
router.delete('/:commentId', authMiddleware, async (req, res) => {
  try {
    const { commentId } = req.params;
    
    // DEBUG CHI TIẾT
    console.log('🔍 === DEBUG DELETE COMMENT ===');
    console.log('🔍 Headers:', req.headers);
    console.log('🔍 req.user:', req.user);
    console.log('🔍 req.user type:', typeof req.user);
    console.log('🔍 req.user keys:', req.user ? Object.keys(req.user) : 'undefined');
    
    if (!req.user) {
      console.log('❌ ERROR: req.user is undefined');
      return res.status(401).json({ 
        message: 'Không tìm thấy thông tin người dùng',
        debug: { headers: req.headers }
      });
    }

    const userId = req.user.id;
    const userRole = req.user.role;

    if (!userId) {
      console.log('❌ ERROR: req.user.id is undefined');
      return res.status(401).json({ 
        message: 'Thông tin người dùng không hợp lệ',
        debug: { user: req.user }
      });
    }

    console.log('✅ User authenticated:', { userId, userRole });

    // Tìm comment
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment không tồn tại' });
    }

    console.log('🔍 Comment found:', {
      id: comment._id,
      userId: comment.userId,
      content: comment.content.substring(0, 50) + '...'
    });

    // Populate song info để kiểm tra chủ bài hát
    await comment.populate('songId', 'uploadedBy');

    // Kiểm tra quyền xóa
    const isAdmin = userRole === 'admin';
    const isCommentOwner = comment.userId.toString() === userId;
    const isSongOwner = comment.songId && 
                       comment.songId.uploadedBy && 
                       comment.songId.uploadedBy.toString() === userId;

    console.log('🔍 Permission check:', { 
      isAdmin, 
      isCommentOwner, 
      isSongOwner,
      commentUserId: comment.userId.toString(),
      currentUserId: userId,
      songUploadedBy: comment.songId?.uploadedBy?.toString()
    });

    if (!isAdmin && !isCommentOwner && !isSongOwner) {
      return res.status(403).json({ 
        message: 'Bạn không có quyền xóa comment này'
      });
    }

    // Xóa comment
    await Comment.findByIdAndDelete(commentId);

    console.log('✅ Comment deleted successfully:', commentId);

    res.json({ 
      message: 'Comment đã được xóa thành công',
      deletedCommentId: commentId
    });

  } catch (error) {
    console.error('❌ Error deleting comment:', error);
    
    res.status(500).json({ 
      message: 'Lỗi server khi xóa comment',
      error: error.message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  }
});

// Hàm đệ quy để xóa comment và tất cả replies
async function deleteCommentAndReplies(commentId) {
  try {
    // Tìm tất cả replies của comment này
    const replies = await Comment.find({ parentCommentId: commentId });
    
    console.log(`Found ${replies.length} replies to delete for comment ${commentId}`);
    
    // Đệ quy xóa tất cả replies
    for (const reply of replies) {
      await deleteCommentAndReplies(reply._id);
    }
    
    // Xóa comment chính
    await Comment.findByIdAndDelete(commentId);
    
    console.log(`Successfully deleted comment ${commentId} and its ${replies.length} replies`);
  } catch (error) {
    console.error(`Error deleting comment ${commentId} and its replies:`, error);
    throw error;
  }
}
// PUT /api/comments/:commentId - Cập nhật comment (chỉ người comment)
router.put('/:commentId', authMiddleware, async (req, res) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    console.log('Updating comment:', { commentId, content, userId }); // Debug log

    // Validation
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: 'Nội dung comment không được để trống' });
    }

    if (content.length > 500) {
      return res.status(400).json({ message: 'Comment không được quá 500 ký tự' });
    }

    // Tìm comment
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment không tồn tại' });
    }

    // Chỉ người comment mới có thể chỉnh sửa
    if (comment.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Bạn chỉ có thể chỉnh sửa comment của chính mình' });
    }

    // Cập nhật comment
    comment.content = content.trim();
    comment.updatedAt = Date.now();
    await comment.save();

    // Populate user info và song info
    await comment.populate([
      { path: 'userId', select: 'username email avatar' },
      { 
        path: 'songId', 
        populate: { path: 'uploadedBy', select: 'username _id role' }
      }
    ]);

    console.log('Comment updated successfully:', commentId); // Debug log

    res.json({
      message: 'Comment đã được cập nhật thành công',
      comment
    });
  } catch (error) {
    console.error('Error updating comment:', error);
    res.status(500).json({ 
      message: 'Lỗi server khi cập nhật comment',
      error: error.message 
    });
  }
});

// GET /api/comments/:commentId/replies - Lấy replies của một comment với nested structure
router.get('/:commentId/replies', async (req, res) => {
  try {
    const { commentId } = req.params;
    const { page = 1, limit = 10, maxDepth = 5 } = req.query;

    console.log('Fetching nested replies for comment:', commentId, 'MaxDepth:', maxDepth);

    // Kiểm tra comment gốc có tồn tại không
    const parentComment = await Comment.findById(commentId);
    if (!parentComment) {
      return res.status(404).json({ message: 'Comment không tồn tại' });
    }

    // Sử dụng static method để lấy nested replies
    const replies = await Comment.getRepliesRecursive(commentId, 0, parseInt(maxDepth));

    // Pagination cho replies cấp 1
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedReplies = replies.slice(startIndex, endIndex);

    // Đếm tổng số replies cấp 1 (không bao gồm nested)
    const totalFirstLevelReplies = await Comment.countDocuments({ 
      parentCommentId: commentId,
      status: 'active'
    });

    console.log(`Found ${replies.length} total replies (including nested) for comment ${commentId}`);

    res.json({
      replies: paginatedReplies,
      totalPages: Math.ceil(totalFirstLevelReplies / limit),
      currentPage: parseInt(page),
      totalFirstLevelReplies,
      maxDepth: parseInt(maxDepth)
    });
  } catch (error) {
    console.error('Error fetching nested replies:', error);
    res.status(500).json({ 
      message: 'Lỗi server khi lấy danh sách replies',
      error: error.message 
    });
  }
});

// POST /api/comments/:commentId/reactions - Thêm/bỏ reaction
router.post('/:commentId/reactions', authMiddleware, async (req, res) => {
  try {
    const { commentId } = req.params;
    const { type } = req.body; // 'like', 'love', 'laugh', 'angry', 'sad', 'wow'
    const userId = req.user.id;

    console.log('🔥 REACTION ROUTE HIT:', { commentId, type, userId, method: req.method, url: req.url }); // Debug log

    // Validation
    const validTypes = ['like', 'love', 'laugh', 'angry', 'sad', 'wow'];
    if (!type || !validTypes.includes(type)) {
      return res.status(400).json({ 
        message: 'Loại reaction không hợp lệ. Các loại hợp lệ: ' + validTypes.join(', ')
      });
    }

    // Tìm comment
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment không tồn tại' });
    }

    // Kiểm tra xem user đã reaction chưa
    const existingReaction = comment.reactions.find(
      reaction => reaction.userId.toString() === userId
    );

    if (existingReaction) {
      // Nếu đã reaction cùng loại, bỏ reaction
      if (existingReaction.type === type) {
        comment.reactions = comment.reactions.filter(
          reaction => reaction.userId.toString() !== userId
        );
      } else {
        // Nếu reaction khác loại, cập nhật loại
        existingReaction.type = type;
        existingReaction.createdAt = new Date();
      }
    } else {
      // Thêm reaction mới
      comment.reactions.push({
        userId,
        type,
        createdAt: new Date()
      });
    }

    await comment.save();

    // Populate để trả về
    await comment.populate([
      { path: 'userId', select: 'username email avatar' },
      { path: 'reactions.userId', select: 'username' },
      { 
        path: 'songId', 
        populate: { path: 'uploadedBy', select: 'username _id role' }
      }
    ]);

    console.log('Reaction updated successfully:', commentId); // Debug log

    res.json({
      message: 'Reaction đã được cập nhật thành công',
      comment
    });
  } catch (error) {
    console.error('Error updating reaction:', error);
    res.status(500).json({ 
      message: 'Lỗi server khi cập nhật reaction',
      error: error.message 
    });
  }
});

// Test route để kiểm tra router
router.get('/test', (req, res) => {
  res.json({ message: 'Comments router is working!' });
});

module.exports = router;