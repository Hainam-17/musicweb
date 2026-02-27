import { defineStore } from 'pinia';
import axios from 'axios';

export const useCommentStore = defineStore('comment', {
  state: () => ({
    comments: [],
    loading: false,
    error: null,
    currentSongComments: [],
    commentModalOpen: false,
    newCommentContent: '',
    editingCommentId: null,
    editingContent: '',
    // QUAN TRỌNG: Thêm totalComments vào state
    totalComments: 0,
    currentPage: 1,
    totalPages: 1,
    hasMore: false
  }),

  getters: {
    getCommentsBySongId: (state) => (songId) => {
      return state.comments.filter(comment => comment.songId === songId);
    },
    
    getCommentById: (state) => (commentId) => {
      return state.comments.find(comment => comment._id === commentId);
    },

    isCommentModalOpen: (state) => state.commentModalOpen,
    
    isLoading: (state) => state.loading,
    
    getError: (state) => state.error,

    // THÊM getter cho totalComments
    getTotalComments: (state) => state.totalComments
  },

  actions: {
    // Hàm helper để tìm comment theo ID (bao gồm cả replies) - ĐÃ SỬA
    findCommentById(commentId) {
      // Tìm trong comments gốc
      let comment = this.currentSongComments.find(c => c._id === commentId);
      if (comment) return comment;
      
      // Tìm trong replies của các comments - TÌM ĐỆ QUY
      for (let parentComment of this.currentSongComments) {
        if (parentComment.replies && parentComment.replies.length > 0) {
          // Tìm trực tiếp trong replies
          comment = parentComment.replies.find(reply => reply._id === commentId);
          if (comment) return comment;
          
          // Nếu không tìm thấy, có thể tìm trong replies của replies (nếu có nested replies)
          for (let reply of parentComment.replies) {
            if (reply.replies && reply.replies.length > 0) {
              const nestedReply = reply.replies.find(nested => nested._id === commentId);
              if (nestedReply) return nestedReply;
            }
          }
        }
      }
      return null;
    },

    // Hàm helper để tìm parent comment của một reply - HÀM MỚI
    findParentComment(replyId) {
      for (let parentComment of this.currentSongComments) {
        // Tìm trong replies trực tiếp
        if (parentComment.replies && parentComment.replies.some(reply => reply._id === replyId)) {
          return parentComment;
        }
        
        // Tìm trong nested replies
        if (parentComment.replies) {
          for (let reply of parentComment.replies) {
            if (reply.replies && reply.replies.some(nested => nested._id === replyId)) {
              return parentComment;
            }
          }
        }
      }
      return null;
    },

    // Mở/đóng modal comment
    openCommentModal() {
      this.commentModalOpen = true;
    },

    closeCommentModal() {
      this.commentModalOpen = false;
      this.newCommentContent = '';
      this.editingCommentId = null;
      this.editingContent = '';
    },

    async fetchComments(songId, page = 1, limit = 20) {
      this.loading = true;
      this.error = null;
      
      try {
        console.log('🔄 fetchComments called with:', { songId, page, limit });

        const token = localStorage.getItem('token');
        const response = await axios.get(`http://localhost:5000/api/comments/${songId}`, {
          params: { 
            page: parseInt(page), 
            limit: parseInt(limit) 
          },
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          timeout: 10000
        });

        console.log('📦 API Response - Status:', response.status);
        console.log('📦 API Response - Data structure:', {
          hasComments: !!response.data.comments,
          commentsCount: response.data.comments ? response.data.comments.length : 0,
          total: response.data.total,
          currentPage: response.data.currentPage
        });
        
        // QUAN TRỌNG: Cập nhật totalComments từ API response
        this.totalComments = response.data.total || response.data.commentsCount || 0;
        this.currentPage = response.data.currentPage || page;
        this.totalPages = response.data.totalPages || 1;
        this.hasMore = this.currentPage < this.totalPages;
        
        if (response.data.comments && response.data.comments.length > 0) {
          console.log(`📦 Received ${response.data.comments.length} comments from API`);
          
          response.data.comments.forEach((comment, index) => {
            console.log(`📦 Comment ${index}:`, {
              id: comment._id,
              content: comment.content,
              hasReplies: !!comment.replies,
              replyCount: comment.replies ? comment.replies.length : 0
            });
            
            // Debug nested replies chi tiết
            if (comment.replies && comment.replies.length > 0) {
              console.log(`   📦 Replies for ${comment._id}:`);
              comment.replies.forEach((reply, replyIndex) => {
                console.log(`   📦 Reply ${replyIndex}:`, {
                  id: reply._id,
                  content: reply.content,
                  hasNestedReplies: !!reply.replies,
                  nestedReplyCount: reply.replies ? reply.replies.length : 0
                });
                
                // Debug nested replies level 2
                if (reply.replies && reply.replies.length > 0) {
                  console.log(`      📦 Nested replies for ${reply._id}:`);
                  reply.replies.forEach((nestedReply, nestedIndex) => {
                    console.log(`      📦 Nested Reply ${nestedIndex}:`, {
                      id: nestedReply._id,
                      content: nestedReply.content,
                      hasNestedReplies: !!nestedReply.replies,
                      nestedReplyCount: nestedReply.replies ? nestedReply.replies.length : 0
                    });
                  });
                }
              });
            } else {
              console.log(`   📦 No replies for comment ${comment._id}`);
            }
          });
        } else {
          console.log('❌ No comments in response');
        }

        if (page === 1) {
          this.currentSongComments = response.data.comments || [];
        } else {
          this.currentSongComments = [...this.currentSongComments, ...(response.data.comments || [])];
        }

        console.log('📦 Final store state - Total comments:', this.totalComments);
        console.log('📦 Pagination info:', {
          currentPage: this.currentPage,
          totalPages: this.totalPages,
          hasMore: this.hasMore
        });
        
        return {
          comments: response.data.comments || [],
          total: this.totalComments,
          currentPage: this.currentPage,
          totalPages: this.totalPages,
          hasMore: this.hasMore
        };
      } catch (error) {
        console.error('❌ Error fetching comments:', error);
        
        if (error.response) {
          this.error = error.response.data?.message || `Lỗi server: ${error.response.status}`;
        } else if (error.request) {
          this.error = 'Không thể kết nối đến server. Vui lòng thử lại.';
        } else {
          this.error = error.message || 'Lỗi khi tải comments';
        }
        
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Thêm comment mới hoặc reply - Cải thiện cho nested structure
    async addComment(songId, content, parentCommentId = null) {
      this.loading = true;
      this.error = null;

      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('Bạn cần đăng nhập để comment');
        }

        console.log('🔄 Adding comment:', { songId, content, parentCommentId });

        const response = await axios.post(
          'http://localhost:5000/api/comments',
          { songId, content, parentCommentId },
          { 
            headers: { Authorization: `Bearer ${token}` },
            timeout: 10000
          }
        );

        console.log('✅ Comment created:', response.data.comment);

        if (response.data.comment) {
          if (parentCommentId) {
            // Nếu là reply, thêm vào replies của comment gốc (đệ quy)
            this.addReplyToComment(parentCommentId, response.data.comment);
          } else {
            // Nếu là comment gốc, thêm vào đầu danh sách
            this.currentSongComments.unshift(response.data.comment);
            // QUAN TRỌNG: Tăng totalComments khi thêm comment mới
            this.totalComments += 1;
            console.log('✅ New comment added. Total comments:', this.totalComments);
          }
        }
        
        this.newCommentContent = '';
        return response.data.comment;
      } catch (error) {
        console.error('Error adding comment:', error);
        
        if (error.response) {
          this.error = error.response.data?.message || `Lỗi server: ${error.response.status}`;
        } else if (error.request) {
          this.error = 'Không thể kết nối đến server. Vui lòng thử lại.';
        } else {
          this.error = error.message || 'Lỗi khi thêm comment';
        }
        
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Helper function để thêm reply vào comment (đệ quy)
    addReplyToComment(parentId, newReply) {
      const addToReplies = (comments) => {
        for (let comment of comments) {
          if (comment._id === parentId) {
            if (!comment.replies) {
              comment.replies = [];
            }
            comment.replies.unshift(newReply);
            console.log(`✅ Reply added to comment ${parentId}. Total replies:`, comment.replies.length);
            return true;
          }
          
          // Tìm trong replies của comment này
          if (comment.replies && comment.replies.length > 0) {
            if (addToReplies(comment.replies)) {
              return true;
            }
          }
        }
        return false;
      };

      if (!addToReplies(this.currentSongComments)) {
        console.error('❌ Parent comment not found:', parentId);
        // FALLBACK: Reload comments để đảm bảo data consistency
        this.fetchComments(this.currentSongComments[0]?.songId?._id || this.currentSongComments[0]?.songId, 1);
      }
    },

    async deleteComment(commentId) {
      this.loading = true;
      this.error = null;

      try {
        // DEBUG token
        const token = localStorage.getItem('token');
        console.log('🔑 Frontend - Token from localStorage:', token);
        console.log('🔑 Frontend - Token length:', token ? token.length : 'none');
        console.log('🔑 Frontend - Token starts with:', token ? token.substring(0, 20) + '...' : 'none');
        
        if (!token) {
          throw new Error('Bạn cần đăng nhập để xóa comment');
        }

        console.log('🗑️ Store: Deleting comment', commentId);

        const response = await axios.delete(
          `http://localhost:5000/api/comments/${commentId}`,
          { 
            headers: { 
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            timeout: 10000
          }
        );

        console.log('✅ Store: Delete success', response.data);
        
        // Xóa comment khỏi state
        this.removeCommentFromState(commentId);
        
        return true;
      } catch (error) {
        console.error('❌ Store: Error deleting comment:', error);
        console.error('❌ Store: Error response data:', error.response?.data);
        console.error('❌ Store: Error response status:', error.response?.status);
        
        if (error.response) {
          this.error = error.response.data?.message || `Lỗi server: ${error.response.status}`;
        } else if (error.request) {
          this.error = 'Không thể kết nối đến server. Vui lòng thử lại.';
        } else {
          this.error = error.message || 'Lỗi khi xóa comment';
        }
        
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Thêm hàm helper để xóa comment khỏi state (cải thiện cho nested structure)
    removeCommentFromState(commentId) {
      const removeFromReplies = (comments) => {
        return comments.filter(comment => {
          if (comment._id === commentId) {
            console.log(`🗑️ Removing comment ${commentId} from state`);
            // QUAN TRỌNG: Giảm totalComments khi xóa comment gốc
            // (Kiểm tra xem có phải là comment gốc không)
            const isRootComment = this.currentSongComments.some(c => c._id === commentId);
            if (isRootComment) {
              this.totalComments = Math.max(0, this.totalComments - 1);
            }
            return false;
          }
          if (comment.replies && comment.replies.length > 0) {
            comment.replies = removeFromReplies(comment.replies);
          }
          return true;
        });
      };

      // Xóa từ tất cả các cấp (gốc và nested)
      this.currentSongComments = removeFromReplies(this.currentSongComments);
      
      console.log(`✅ Comment ${commentId} removed from state. Total comments:`, this.totalComments);
    },

    // Thêm hàm helper để cập nhật comment trong state (đệ quy)
    updateCommentInState(commentId, updatedComment) {
      const updateInReplies = (comments) => {
        for (let comment of comments) {
          if (comment._id === commentId) {
            Object.assign(comment, updatedComment);
            console.log(`✅ Updated comment ${commentId} in state`);
            return true;
          }
          
          if (comment.replies && comment.replies.length > 0) {
            if (updateInReplies(comment.replies)) {
              return true;
            }
          }
        }
        return false;
      };

      updateInReplies(this.currentSongComments);
    },

    // Cập nhật comment
    async updateComment(commentId, content) {
      this.loading = true;
      this.error = null;

      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('Bạn cần đăng nhập để chỉnh sửa comment');
        }

        const response = await axios.put(
          `http://localhost:5000/api/comments/${commentId}`,
          { content },
          { 
            headers: { Authorization: `Bearer ${token}` },
            timeout: 10000
          }
        );

        // Cập nhật comment trong danh sách (đệ quy)
        this.updateCommentInState(commentId, response.data.comment);

        this.editingCommentId = null;
        this.editingContent = '';
        return response.data.comment;
      } catch (error) {
        console.error('Error updating comment:', error);
        
        if (error.response) {
          this.error = error.response.data?.message || `Lỗi server: ${error.response.status}`;
        } else if (error.request) {
          this.error = 'Không thể kết nối đến server. Vui lòng thử lại.';
        } else {
          this.error = error.message || 'Lỗi khi cập nhật comment';
        }
        
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Bắt đầu chỉnh sửa comment
    startEditingComment(commentId, currentContent) {
      this.editingCommentId = commentId;
      this.editingContent = currentContent;
    },

    // Hủy chỉnh sửa comment
    cancelEditingComment() {
      this.editingCommentId = null;
      this.editingContent = '';
    },

    // Kiểm tra quyền xóa comment - ĐÃ SỬA LỖI
    canDeleteComment(comment, currentUser) {
      // THÊM KIỂM TRA SAFE
      if (!currentUser || !comment || !comment.userId) return false;
      
      // Admin có thể xóa mọi comment
      if (currentUser.role === 'admin') return true;
      
      // Người comment có thể xóa comment của mình
      if (comment.userId._id === currentUser._id) return true;
      
      // Chủ bài hát có thể xóa comment trên bài hát của mình
      if (comment.songId && comment.songId.uploadedBy && comment.songId.uploadedBy._id === currentUser._id) return true;
      
      return false;
    },

    // Kiểm tra quyền chỉnh sửa comment - ĐÃ SỬA LỖI
    canEditComment(comment, currentUser) {
      // THÊM KIỂM TRA SAFE
      if (!currentUser || !comment || !comment.userId) return false;
      
      // Chỉ người comment mới có thể chỉnh sửa
      return comment.userId._id === currentUser._id;
    },

    // Kiểm tra có phải chủ bài hát không - ĐÃ SỬA LỖI
    isSongOwner(comment, currentUser) {
      // THÊM KIỂM TRA SAFE
      if (!currentUser || !comment || !comment.songId) return false;
      return comment.songId.uploadedBy && comment.songId.uploadedBy._id === currentUser._id;
    },

    // Thêm/bỏ reaction cho comment
    async toggleReaction(commentId, reactionType) {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('Bạn cần đăng nhập để reaction');
        }

        const response = await axios.post(
          `http://localhost:5000/api/comments/${commentId}/reactions`,
          { type: reactionType },
          { 
            headers: { Authorization: `Bearer ${token}` },
            timeout: 10000
          }
        );

        // Cập nhật comment trong state (đệ quy)
        this.updateCommentInState(commentId, { reactions: response.data.comment.reactions });

        return response.data.comment;
      } catch (error) {
        console.error('Error toggling reaction:', error);
        
        if (error.response) {
          this.error = error.response.data?.message || `Lỗi server: ${error.response.status}`;
        } else if (error.request) {
          this.error = 'Không thể kết nối đến server. Vui lòng thử lại.';
        } else {
          this.error = error.message || 'Lỗi khi cập nhật reaction';
        }
        
        throw error;
      }
    },

    // Lấy thêm replies cho một comment
    async loadMoreReplies(commentId, page = 1) {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/comments/${commentId}/replies`,
          {
            params: { page, limit: 10 },
            timeout: 10000
          }
        );

        // Tìm comment gốc và thêm replies
        const parentComment = this.findCommentById(commentId);
        if (parentComment) {
          if (page === 1) {
            parentComment.replies = response.data.replies;
          } else {
            parentComment.replies = [...parentComment.replies, ...response.data.replies];
          }
        }

        return response.data;
      } catch (error) {
        console.error('Error loading replies:', error);
        
        if (error.response) {
          this.error = error.response.data?.message || `Lỗi server: ${error.response.status}`;
        } else if (error.request) {
          this.error = 'Không thể kết nối đến server. Vui lòng thử lại.';
        } else {
          this.error = error.message || 'Lỗi khi tải replies';
        }
        
        throw error;
      }
    },  
    
    // Kiểm tra user đã reaction chưa - ĐÃ SỬA LỖI
    getUserReaction(comment, currentUser) {
      // THÊM KIỂM TRA SAFE
      if (!currentUser || !comment || !comment.reactions || !currentUser._id) return null;
      
      const userReaction = comment.reactions.find(
        reaction => reaction.userId && reaction.userId._id === currentUser._id
      );
      return userReaction ? userReaction.type : null;
    },

    // Đếm số lượng reaction theo loại - ĐÃ SỬA LỖI
    getReactionCount(comment, type) {
      // THÊM KIỂM TRA SAFE
      if (!comment || !comment.reactions) return 0;
      return comment.reactions.filter(reaction => reaction.type === type).length;
    },

    // Reset state - CẬP NHẬT: reset cả totalComments
    resetComments() {
      this.comments = [];
      this.currentSongComments = [];
      this.totalComments = 0;
      this.currentPage = 1;
      this.totalPages = 1;
      this.hasMore = false;
      this.error = null;
      this.newCommentContent = '';
      this.editingCommentId = null;
      this.editingContent = '';
    }
  }
});