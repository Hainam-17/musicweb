import { defineStore } from 'pinia';
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/auth',
});

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    isLoading: false,
    isAuthenticated: !!localStorage.getItem('token'),
    isInitialized: false,
    // ✅ ĐỔI TÊN: Thành "forgotPasswordLoading" (không có "is")
    forgotPasswordLoading: false,
  }),

  getters: {
    isAdmin: (state) => state.user?.role === 'admin',
    currentUser: (state) => state.user,
    // ✅ ĐỔI TÊN: Getter có "is", state không có "is"
    isForgotPasswordLoading: (state) => state.forgotPasswordLoading,
  },

  actions: {
    // 👇 METHOD KHỞI TẠO AUTH STATE
    initializeAuth() {
      const token = localStorage.getItem('token');
      if (token) {
        this.token = token;
        this.isAuthenticated = true;
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Tự động lấy thông tin user nếu có token
        this.fetchCurrentUser();
      }
      this.isInitialized = true;
      console.log('🔄 Auth initialized:', this.isAuthenticated);
    },

    // 👇 METHOD XỬ LÝ SOCIAL LOGIN THÀNH CÔNG
    async handleSocialLoginSuccess(token) {
      try {
        console.log('🔄 Handling social login success...');
        
        // Lưu token mới
        this.token = token;
        this.isAuthenticated = true;
        localStorage.setItem('token', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Lấy thông tin user ngay lập tức
        await this.fetchCurrentUser();
        
        console.log('✅ Social login completed - User:', this.user);
        return true;
      } catch (error) {
        console.error('❌ Social login error:', error);
        this.logout();
        return false;
      }
    },

    // 👇 METHOD LẤY THÔNG TIN USER
    async fetchCurrentUser() {
      if (!this.token) return;
      
      try {
        const response = await api.get('/me');
        this.user = response.data;
        this.isAuthenticated = true;
        console.log('✅ User fetched:', this.user);
        return this.user;
      } catch (error) {
        console.error('❌ Failed to fetch user:', error);
        
        // ✅ CHỈ LOGOUT NẾU LỖI 401 (UNAUTHORIZED)
        if (error.response?.status === 401) {
          this.logout();
        } else {
          console.warn('⚠️ Failed to fetch user but token might still be valid');
        }
        throw error;
      }
    },

    async login(email, password) {
      this.isLoading = true;
      try {
        const response = await api.post('/login', { email, password });
        const { user, token } = response.data;
        this.setUser(user, token);
        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: error.response?.data?.message || 'Đăng nhập thất bại',
        };
      } finally {
        this.isLoading = false;
      }
    },

    async register(userData) {
      this.isLoading = true;
      try {
        const response = await api.post('/register', {
          username: userData.username,
          email: userData.email,
          password: userData.password,
        });
        const { user, token } = response.data;
        this.setUser(user, token);
        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: error.response?.data?.message || 'Đăng ký thất bại',
        };
      } finally {
        this.isLoading = false;
      }
    },

    logout() {
      this.user = null;
      this.token = null;
      this.isAuthenticated = false;
      this.isInitialized = false;
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      console.log('🔒 User logged out');
    },

    setUser(user, token) {
      this.user = user;
      this.token = token;
      this.isAuthenticated = true;
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      console.log('✅ User set:', user);
    },

    // 👇 INIT AUTH ĐỂ SỬ DỤNG METHOD MỚI
    async initAuth() {
      this.initializeAuth();
    },

    // =========================
    // 👇 Favorites
    // =========================
    async toggleFavorite(songId) {
      try {
        const res = await api.post(`/favorites/${songId}`);
        this.user.favorites = res.data.favorites;
      } catch (error) {
        console.error('Toggle favorite error:', error.response?.data || error.message);
      }
    },

    // =========================
    // 👇 Playlists
    // =========================
    async addToPlaylist(playlistId, songId) {
      try {
        const res = await api.post(`/playlists/${playlistId}/songs`, { songId });
        const updatedPlaylist = res.data.playlist;
        const index = this.user.playlists.findIndex(pl => pl._id === updatedPlaylist._id);
        if (index !== -1) {
          this.user.playlists[index] = updatedPlaylist;
        }
      } catch (error) {
        console.error('Add to playlist error:', error.response?.data || error.message);
      }
    },

    async createPlaylist(name) {
      try {
        const res = await api.post('/playlists', { name });
        this.user.playlists = res.data.playlists;
      } catch (error) {
        console.error('Create playlist error:', error.response?.data || error.message);
      }
    },

    async deletePlaylist(playlistId) {
      try {
        const res = await api.delete(`/playlists/${playlistId}`);
        this.user.playlists = res.data.playlists;
      } catch (error) {
        console.error('Delete playlist error:', error.response?.data || error.message);
      }
    },

    async removeSongFromPlaylist(playlistId, songId) {
      try {
        const res = await api.delete(`/playlists/${playlistId}/songs/${songId}`);
        const updatedPlaylist = res.data.playlist;
        const index = this.user.playlists.findIndex(pl => pl._id === updatedPlaylist._id);
        if (index !== -1) {
          this.user.playlists[index] = updatedPlaylist;
        }
      } catch (error) {
        console.error('Remove song error:', error.response?.data || error.message);
      }
    },

    // =========================
    // 👇 Admin
    // =========================
    async getAllUsers() {
      try {
        const response = await api.get('/users');
        return response.data;
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Không thể lấy danh sách người dùng');
      }
    },

    async deleteUser(userId) {
      try {
        await api.delete(`/users/${userId}`);
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Không thể xóa người dùng');
      }
    },

    async updateUserRole(userId, newRole) {
      try {
        await api.patch(`/users/${userId}`, { role: newRole });
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Không thể cập nhật vai trò');
      }
    },

    // =========================
    // 👇 Forgot Password - ĐÃ SỬA HOÀN TOÀN
    // =========================
    async forgotPassword(email) {
      // ✅ SỬA: Dùng state name mới "forgotPasswordLoading"
      this.forgotPasswordLoading = true;
      try {
        console.log('🔄 Sending forgot password request for:', email);
        const response = await api.post('/forgot-password', { email });
        console.log('✅ Forgot password response:', response.data);
        
        return { 
          success: true, 
          message: response.data.message || "Email khôi phục đã được gửi thành công" 
        };
      } catch (error) {
        console.error('❌ Forgot password API error:', error);
        console.error('Error response:', error.response?.data);
        
        let errorMessage = "Không thể gửi email khôi phục mật khẩu. Vui lòng thử lại sau.";
        
        if (error.response?.status === 500) {
          errorMessage = "Server đang gặp sự cố. Vui lòng thử lại sau.";
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
          errorMessage = "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.";
        }
        
        return {
          success: false,
          error: errorMessage
        };
      } finally {
        // ✅ SỬA: Dùng state name mới "forgotPasswordLoading"
        this.forgotPasswordLoading = false;
      }
    },

    async resetPassword(token, newPassword) {
      try {
        const response = await api.post('/reset-password', { token, newPassword });
        return { success: true, message: response.data.message };
      } catch (error) {
        return {
          success: false,
          error: error.response?.data?.message || 'Không thể đặt lại mật khẩu',
        };
      }
    },

    async verifyResetToken(token) {
      try {
        const response = await api.get(`/verify-reset-token/${token}`);
        return { success: true, message: response.data.message };
      } catch (error) {
        return {
          success: false,
          error: error.response?.data?.message || 'Token không hợp lệ',
        };
      }
    },
  },
});