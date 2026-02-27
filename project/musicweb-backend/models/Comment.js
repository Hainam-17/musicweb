const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  songId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Song', 
    required: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  content: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 500 // Giới hạn độ dài comment
  },
  // Trả lời comment - hỗ trợ nhiều cấp
  parentCommentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null // null = comment gốc, có giá trị = reply
  },
  // Thêm trường để theo dõi độ sâu của reply (để giới hạn độ sâu)
  depth: {
    type: Number,
    default: 0,
    max: 10 // Giới hạn tối đa 10 cấp nested
  },
  // Đếm số replies để tối ưu hiệu suất
  repliesCount: {
    type: Number,
    default: 0
  },
  // Emotion reactions
  reactions: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    type: {
      type: String,
      enum: ['like', 'love', 'laugh', 'angry', 'sad', 'wow'],
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Trạng thái comment (để hỗ trợ moderation)
  status: {
    type: String,
    enum: ['active', 'hidden', 'deleted'],
    default: 'active'
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Index để tối ưu query
commentSchema.index({ songId: 1, createdAt: -1 });
commentSchema.index({ userId: 1 });
commentSchema.index({ parentCommentId: 1, createdAt: 1 }); // Tối ưu cho reply
commentSchema.index({ 'reactions.userId': 1 }); // Tối ưu cho reaction
commentSchema.index({ depth: 1 }); // Tối ưu cho nested queries
commentSchema.index({ status: 1 }); // Tối ưu cho moderation

// Middleware để cập nhật updatedAt và tính toán depth
commentSchema.pre('save', async function(next) {
  this.updatedAt = Date.now();
  
  // Tính toán depth nếu có parentCommentId
  if (this.parentCommentId && this.isNew) {
    try {
      const parentComment = await this.constructor.findById(this.parentCommentId);
      if (parentComment) {
        this.depth = parentComment.depth + 1;
        
        // Giới hạn độ sâu tối đa
        if (this.depth > 10) {
          return next(new Error('Không thể reply quá 10 cấp'));
        }
      }
    } catch (error) {
      return next(error);
    }
  }
  
  next();
});

// Middleware để cập nhật repliesCount khi có reply mới
commentSchema.post('save', async function(doc, next) {
  if (doc.parentCommentId && doc.isNew) {
    try {
      await this.constructor.findByIdAndUpdate(
        doc.parentCommentId,
        { $inc: { repliesCount: 1 } }
      );
    } catch (error) {
      console.error('Error updating replies count:', error);
    }
  }
  next();
});

// Static method để lấy nested comments hiệu quả
commentSchema.statics.getNestedComments = async function(songId, options = {}) {
  const { page = 1, limit = 20, maxDepth = 5 } = options;
  
  // Lấy comments gốc (depth = 0)
  const rootComments = await this.find({
    songId,
    parentCommentId: null,
    status: 'active'
  })
    .populate('userId', 'username email avatar')
    .populate('reactions.userId', 'username')
    .populate({
      path: 'songId',
      populate: { path: 'uploadedBy', select: 'username _id role' }
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  // Lấy replies cho mỗi comment gốc (giới hạn độ sâu)
  const commentsWithReplies = await Promise.all(
    rootComments.map(async (comment) => {
      const replies = await this.getRepliesRecursive(comment._id, 0, maxDepth);
      return { ...comment.toObject(), replies };
    })
  );

  return commentsWithReplies;
};

// Static method để lấy replies đệ quy
commentSchema.statics.getRepliesRecursive = async function(parentId, currentDepth, maxDepth) {
  if (currentDepth >= maxDepth) {
    return [];
  }

  const replies = await this.find({
    parentCommentId: parentId,
    status: 'active'
  })
    .populate('userId', 'username email avatar')
    .populate('reactions.userId', 'username')
    .populate({
      path: 'songId',
      populate: { path: 'uploadedBy', select: 'username _id role' }
    })
    .sort({ createdAt: 1 })
    .limit(10); // Giới hạn số replies mỗi cấp

  // Lấy nested replies cho mỗi reply
  const repliesWithNested = await Promise.all(
    replies.map(async (reply) => {
      const nestedReplies = await this.getRepliesRecursive(reply._id, currentDepth + 1, maxDepth);
      return { ...reply.toObject(), replies: nestedReplies };
    })
  );

  return repliesWithNested;
};

module.exports = mongoose.model('Comment', commentSchema);

