<template>
  <div class="login-page">
    <div class="background-animation">
      <div class="floating-element"></div>
      <div class="floating-element"></div>
      <div class="floating-element"></div>
    </div>

    <div class="auth-container">
      <div class="auth-card">
        <div class="logo-section">
          <div class="logo">
            <i class="fas fa-music"></i>
          </div>
          <h1 class="auth-title">Đăng nhập</h1>
          <p class="auth-subtitle">Chào mừng trở lại với Sportifree</p>
        </div>

        <form @submit.prevent="handleLogin" class="auth-form">
          <div class="input-group">
            <i class="input-icon fas fa-envelope"></i>
            <input
              v-model="email"
              type="email"
              class="auth-input"
              placeholder="Email"
              required
            />
            <span class="input-highlight"></span>
          </div>

          <div class="input-group">
            <i class="input-icon fas fa-lock"></i>
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              class="auth-input"
              placeholder="Mật khẩu"
              required
            />
            <span class="input-highlight"></span>
            <i
              class="password-toggle"
              :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"
              @click="showPassword = !showPassword"
            ></i>
          </div>

          <div v-if="errorMessage" class="error-message">
            <i class="error-icon fas fa-exclamation-circle"></i>
            <span>{{ errorMessage }}</span>
          </div>

          <button type="submit" class="auth-button" :disabled="isLoading">
            <div class="button-content">
              <span class="button-text">
                {{ isLoading ? "Đang đăng nhập..." : "Đăng nhập" }}
              </span>
              <div v-if="isLoading" class="button-loader"></div>
            </div>
          </button>
        </form>

        <div class="auth-options">
          <div class="remember-me" @click="rememberMe = !rememberMe">
            <div class="checkbox" :class="{ checked: rememberMe }"></div>
            <span>Ghi nhớ đăng nhập</span>
          </div>
          <router-link to="/forgot-password" class="forgot-password"
            >Quên mật khẩu?</router-link
          >
        </div>
        <div class="social-login">
          <div class="social-divider">Hoặc đăng ký với</div>
          <div class="social-buttons">
            <div
              class="social-button google"
              @click="loginWithGoogle"
              :class="{ loading: socialLoading === 'google' }"
            >
              <img
                v-if="socialLoading !== 'google'"
                src="https://www.google.com/favicon.ico"
                alt="Google Logo"
                class="social-logo"
              />
              <div v-else class="social-loader"></div>
            </div>
            <div
              class="social-button facebook"
              @click="loginWithFacebook"
              :class="{ loading: socialLoading === 'facebook' }"
            >
              <img
                v-if="socialLoading !== 'facebook'"
                src="https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg"
                alt="Facebook Logo"
                class="social-logo"
              />
              <div v-else class="social-loader"></div>
            </div>
            <div
              class="social-button apple"
              @click="loginWithApple"
              :class="{ loading: socialLoading === 'apple' }"
            >
              <img
                v-if="socialLoading !== 'apple'"
                src="https://www.apple.com/favicon.ico"
                alt="Apple Logo"
                class="social-logo"
              />
              <div v-else class="social-loader"></div>
            </div>
          </div>
        </div>

        <p class="auth-switch">
          Chưa có tài khoản?
          <router-link to="/register" class="auth-link">Đăng ký ngay</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { useAuthStore } from "../stores/auth";

export default {
  name: "LoginView",
  data() {
    return {
      email: "",
      password: "",
      showPassword: false,
      rememberMe: false,
      isLoading: false,
      socialLoading: "",
      errorMessage: "",
      hasProcessedOAuth: false, // ✅ THÊM: Tránh xử lý trùng lặp
    };
  },
  async mounted() {
    // Ẩn sidebar và playbar khi vào trang đăng nhập
    this.hideLayoutElements();

    // ✅ SỬA: Đảm bảo auth store được đồng bộ trước khi kiểm tra OAuth
    await this.initializeAuthStore();

    // Kiểm tra OAuth callback parameters
    await this.checkOAuthCallback();
  },
  beforeUnmount() {
    // Hiện lại sidebar và playbar khi rời trang
    this.showLayoutElements();
  },
  methods: {
    // ✅ THÊM: Khởi tạo auth store
    async initializeAuthStore() {
      try {
        const authStore = useAuthStore();
        // Đảm bảo store có token mới nhất từ localStorage
        const token = localStorage.getItem("token");
        if (token && !authStore.token) {
          authStore.setToken(token);
          // ✅ THÊM: Fetch user data nếu có token nhưng chưa có user
          if (!authStore.user) {
            await authStore.fetchUserProfile();
          }
        }
      } catch (error) {
        console.warn("Auth store initialization warning:", error);
      }
    },

    async handleLogin() {
      this.isLoading = true;
      this.errorMessage = "";

      try {
        const res = await axios.post("/api/auth/login", {
          email: this.email,
          password: this.password,
          rememberMe: this.rememberMe,
        });

        const authStore = useAuthStore();

        // ✅ SỬA: Đảm bảo store được cập nhật hoàn toàn
        await authStore.setUser(res.data.user, res.data.token);

        // Hiệu ứng thành công
        this.showSuccessAnimation();

        // ✅ THÊM: Đợi store cập nhật xong mới chuyển trang
        setTimeout(async () => {
          // Đảm bảo layout được hiển thị đúng
          this.showLayoutElements();

          // Chuyển hướng về trang chủ
          this.$router.push("/");
        }, 1500);
      } catch (err) {
        this.errorMessage = err.response?.data?.message || "Đăng nhập thất bại";
        this.showErrorAnimation();
        console.error("Login error:", err);
      } finally {
        this.isLoading = false;
      }
    },

    loginWithGoogle() {
      this.socialLoading = "google";
      console.log("🔗 Redirecting to Google OAuth...");
      // Lưu trạng thái hiện tại để tránh xử lý trùng
      this.hasProcessedOAuth = false;
      window.location.href = "/api/auth/google";
    },

    loginWithFacebook() {
      this.socialLoading = "facebook";
      console.log("🔗 Redirecting to Facebook OAuth...");
      this.hasProcessedOAuth = false;
      window.location.href = "/api/auth/facebook";
    },

    loginWithApple() {
      this.socialLoading = "apple";
      console.log("🔗 Redirecting to Apple OAuth...");
      this.hasProcessedOAuth = false;
      window.location.href = "/api/auth/apple";
    },

    // ✅ SỬA: Hàm kiểm tra OAuth callback với xử lý tốt hơn
    async checkOAuthCallback() {
      // Tránh xử lý trùng lặp
      if (this.hasProcessedOAuth) return;

      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get("token");
      const error = urlParams.get("error");

      console.log("🔍 LoginView - OAuth callback check:");
      console.log("Token:", token ? "Present" : "None");
      console.log("Error:", error || "None");

      if (token) {
        this.hasProcessedOAuth = true;
        console.log("✅ OAuth login successful, processing...");
        await this.processOAuthLogin(token);
      } else if (error) {
        this.hasProcessedOAuth = true;
        console.error("❌ OAuth login failed:", error);
        this.errorMessage = this.getOAuthErrorMessage(error);
        this.showErrorAnimation();
        this.cleanUrlParameters();
      }
    },

    // ✅ SỬA: Xử lý login thành công từ OAuth với async/await
    async processOAuthLogin(token) {
      try {
        console.log("🔄 Processing OAuth login with token...");

        const authStore = useAuthStore();

        // Lưu token vào localStorage và store
        localStorage.setItem("token", token);
        authStore.setToken(token);

        // ✅ QUAN TRỌNG: Đợi fetch user profile hoàn tất
        await authStore.fetchUserProfile();

        console.log("✅ OAuth processing complete, user:", authStore.user);

        // Hiệu ứng thành công
        this.showSuccessAnimation();

        // Xóa parameters khỏi URL
        this.cleanUrlParameters();

        // ✅ Đảm bảo layout được hiển thị trước khi chuyển trang
        this.showLayoutElements();

        // Chuyển hướng về homepage sau khi mọi thứ đã sẵn sàng
        setTimeout(() => {
          console.log("🔄 Redirecting to home page...");
          this.$router.push("/");
        }, 1000);
      } catch (err) {
        console.error("OAuth login processing error:", err);
        this.errorMessage = "Lỗi xử lý đăng nhập";
        this.showErrorAnimation();
        // Vẫn dọn dẹp URL dù có lỗi
        this.cleanUrlParameters();
      }
    },

    getOAuthErrorMessage(error) {
      const errorMessages = {
        oauth_failed: "Đăng nhập bằng mạng xã hội thất bại",
        no_user: "Không thể tạo tài khoản",
        access_denied: "Bạn đã từ chối đăng nhập",
      };
      return errorMessages[error] || "Đăng nhập thất bại";
    },

    cleanUrlParameters() {
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
    },

    hideLayoutElements() {
      // Ẩn sidebar
      const sidebar = document.querySelector(".sidebar, .navigation, nav");
      if (sidebar) {
        sidebar.style.display = "none";
        this.originalSidebarDisplay = sidebar.style.display;
      }

      // Ẩn playbar/player
      const playbar = document.querySelector(".playbar, .player, .music-player, footer");
      if (playbar) {
        playbar.style.display = "none";
        this.originalPlaybarDisplay = playbar.style.display;
      }

      document.body.classList.add("login-page-active");
    },

    showLayoutElements() {
      // Hiện lại sidebar
      const sidebar = document.querySelector(".sidebar, .navigation, nav");
      if (sidebar) {
        sidebar.style.display = this.originalSidebarDisplay || "block";
      }

      // Hiện lại playbar/player
      const playbar = document.querySelector(".playbar, .player, .music-player, footer");
      if (playbar) {
        playbar.style.display = this.originalPlaybarDisplay || "block";
      }

      document.body.classList.remove("login-page-active");
    },

    showSuccessAnimation() {
      const button = document.querySelector(".auth-button");
      button.classList.add("success-animation");
      setTimeout(() => {
        button.classList.remove("success-animation");
      }, 1000);
    },

    showErrorAnimation() {
      const form = document.querySelector(".auth-form");
      form.classList.add("error-shake");
      setTimeout(() => {
        form.classList.remove("error-shake");
      }, 500);
    },
  },
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 50%, #16213e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

/* Ẩn layout elements khi ở trang login */
body.login-page-active .sidebar,
body.login-page-active .navigation,
body.login-page-active nav,
body.login-page-active .playbar,
body.login-page-active .player,
body.login-page-active .music-player,
body.login-page-active footer {
  display: none !important;
}

.social-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-bottom: 15px;
}

.social-button {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid #444;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 50px;
  height: 50px;
}

.social-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.social-button:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.1);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.social-button.google:hover {
  background: #db4437;
  border-color: #db4437;
}

.social-button.facebook:hover {
  background: #1877f2;
  border-color: #1877f2;
}

.social-button.apple:hover {
  background: #000;
  border-color: #000;
}

/* ✅ THÊM: CSS cho social loading state */
.social-button.loading {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none !important;
}

.social-loader {
  width: 20px;
  height: 20px;
  border: 2px solid transparent;
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.social-button.google .social-loader {
  border-top-color: white;
}

.social-button.facebook .social-loader {
  border-top-color: white;
}

.social-button.apple .social-loader {
  border-top-color: white;
}

.background-animation {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  opacity: 0.3;
}

.floating-element {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(29, 185, 84, 0.3) 0%, transparent 70%);
  animation: float 15s infinite linear;
}

.floating-element:nth-child(1) {
  width: 200px;
  height: 200px;
  top: 10%;
  left: 10%;
  animation-duration: 20s;
}

.floating-element:nth-child(2) {
  width: 150px;
  height: 150px;
  top: 60%;
  right: 10%;
  animation-duration: 25s;
  animation-direction: reverse;
}

.floating-element:nth-child(3) {
  width: 100px;
  height: 100px;
  bottom: 20%;
  left: 20%;
  animation-duration: 30s;
}

.auth-container {
  width: 100%;
  max-width: 500px;
  z-index: 1;
}

.auth-card {
  background: rgba(15, 15, 15, 0.95);
  border-radius: 20px;
  padding: 40px 35px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(15px);
  animation: cardEntrance 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
  position: relative;
  overflow: hidden;
}

.auth-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 5px;
  background: linear-gradient(90deg, #1db954, #1ed760, #1db954);
  background-size: 200% 100%;
  animation: shimmer 3s infinite linear;
}

.logo-section {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #1db954, #1ed760);
  border-radius: 50%;
  margin-bottom: 15px;
  box-shadow: 0 5px 15px rgba(29, 185, 84, 0.4);
  animation: logoPulse 2s infinite alternate;
}

.logo i {
  font-size: 28px;
  color: white;
}

.auth-title {
  font-size: 32px;
  font-weight: 700;
  background: linear-gradient(45deg, #1db954, #1ed760);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 5px;
  letter-spacing: 0.5px;
}

.auth-subtitle {
  color: #aaa;
  font-size: 14px;
  font-weight: 400;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.input-group {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #777;
  transition: all 0.3s ease;
  z-index: 2;
}

.auth-input {
  width: 100%;
  padding: 16px 16px 16px 45px;
  border: 2px solid #333;
  border-radius: 12px;
  background: rgba(40, 40, 40, 0.7);
  color: #fff;
  font-size: 16px;
  transition: all 0.4s ease;
  outline: none;
  position: relative;
  z-index: 1;
}

.auth-input::placeholder {
  color: #777;
  transition: color 0.3s ease;
}

.auth-input:focus {
  border-color: #1db954;
  background: rgba(50, 50, 50, 0.9);
  box-shadow: 0 0 0 4px rgba(29, 185, 84, 0.15);
  transform: translateY(-2px);
}

.auth-input:focus + .input-icon {
  color: #1db954;
  transform: translateY(-50%) scale(1.1);
}

.auth-input:focus::placeholder {
  color: #999;
}

.input-highlight {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #1db954, #1ed760);
  border-radius: 2px;
  transition: width 0.4s ease;
  z-index: 2;
}

.auth-input:focus ~ .input-highlight {
  width: 100%;
}

.password-toggle {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #777;
  cursor: pointer;
  transition: color 0.3s ease;
  z-index: 2;
}

.password-toggle:hover {
  color: #1db954;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #ff6b6b;
  font-size: 14px;
  padding: 12px 15px;
  background: rgba(255, 107, 107, 0.1);
  border-radius: 10px;
  border-left: 4px solid #ff6b6b;
  animation: fadeIn 0.4s ease;
}

.error-icon {
  font-size: 16px;
}

.auth-button {
  position: relative;
  background: linear-gradient(45deg, #1db954, #1ed760);
  color: white;
  padding: 16px;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.4s ease;
  overflow: hidden;
  margin-top: 10px;
  box-shadow: 0 5px 15px rgba(29, 185, 84, 0.3);
}

.auth-button:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(29, 185, 84, 0.5);
}

.auth-button:active:not(:disabled) {
  transform: translateY(0);
}

.auth-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.button-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  position: relative;
  z-index: 2;
}

.button-text {
  transition: opacity 0.3s ease;
}

.button-loader {
  width: 20px;
  height: 20px;
  border: 2px solid transparent;
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.auth-button:disabled .button-text {
  opacity: 0.7;
}

.auth-button::after {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.auth-button:hover:not(:disabled)::after {
  left: 100%;
}

.auth-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  font-size: 14px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #aaa;
  cursor: pointer;
  transition: color 0.3s ease;
}

.remember-me:hover {
  color: #fff;
}

.checkbox {
  width: 18px;
  height: 18px;
  border: 2px solid #444;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.checkbox.checked {
  background: #1db954;
  border-color: #1db954;
}

.checkbox.checked::after {
  content: "✓";
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.forgot-password {
  color: #1db954;
  text-decoration: none;
  transition: color 0.3s ease;
}

.forgot-password:hover {
  color: #1ed760;
  text-decoration: underline;
}

.social-login {
  margin-top: 30px;
  text-align: center;
}

.social-divider {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  color: #666;
  font-size: 14px;
}

.social-divider::before,
.social-divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: #444;
  margin: 0 10px;
}

.social-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-bottom: 15px;
}

.social-button {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid #444;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 50px;
  height: 50px;
}

.social-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.social-button:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.1);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.social-button.google:hover {
  background: #db4437;
  border-color: #db4437;
}

.social-button.facebook:hover {
  background: #1877f2;
  border-color: #1877f2;
}

.social-button.apple:hover {
  background: #000;
  border-color: #000;
}

.auth-switch {
  text-align: center;
  margin-top: 30px;
  color: #888;
  font-size: 15px;
}

.auth-link {
  position: relative;
  color: #1db954;
  text-decoration: none;
  font-weight: 500;
  padding-bottom: 2px;
  transition: color 0.3s ease;
}

.auth-link::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: #1db954;
  transition: width 0.3s ease;
  border-radius: 2px;
}

.auth-link:hover {
  color: #1ed760;
}

.auth-link:hover::after {
  width: 100%;
}

/* Animations */
@keyframes float {
  0% {
    transform: translate(0, 0) rotate(0deg);
  }
  100% {
    transform: translate(100px, 100px) rotate(360deg);
  }
}

@keyframes cardEntrance {
  0% {
    opacity: 0;
    transform: translateY(50px) rotateX(-10deg);
  }
  100% {
    opacity: 1;
    transform: translateY(0) rotateX(0);
  }
}

@keyframes logoPulse {
  0% {
    transform: scale(1);
  }
  100% {
    transform: scale(1.05);
  }
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.success-animation {
  animation: successPulse 0.6s ease;
}

@keyframes successPulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.error-shake {
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-8px);
  }
  75% {
    transform: translateX(8px);
  }
}

/* Responsive */
@media (max-width: 480px) {
  .auth-card {
    padding: 30px 25px;
  }

  .auth-title {
    font-size: 28px;
  }

  .social-buttons {
    flex-direction: column;
    gap: 8px;
  }

  .social-button {
    max-width: 100%;
    padding: 12px 15px;
    width: 50px;
    height: 50px;
  }

  .auth-options {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }

  .login-page {
    padding: 10px;
  }

  .auth-container {
    max-width: 100%;
  }
}
</style>
