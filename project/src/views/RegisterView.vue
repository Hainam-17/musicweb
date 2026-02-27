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
          <h1 class="auth-title">Đăng ký</h1>
          <p class="auth-subtitle">Tạo tài khoản mới với Sportifree</p>
        </div>

        <form @submit.prevent="handleRegister" class="auth-form">
          <div class="input-group">
            <i class="input-icon fas fa-user"></i>
            <input
              v-model="username"
              type="text"
              class="auth-input"
              placeholder="Tên người dùng"
              required
            />
            <span class="input-highlight"></span>
          </div>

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

          <div class="input-group">
            <i class="input-icon fas fa-lock"></i>
            <input
              v-model="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              class="auth-input"
              placeholder="Xác nhận mật khẩu"
              required
            />
            <span class="input-highlight"></span>
            <i
              class="password-toggle"
              :class="showConfirmPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"
              @click="showConfirmPassword = !showConfirmPassword"
            ></i>
          </div>

          <div class="terms-agreement">
            <div class="remember-me" @click="agreeTerms = !agreeTerms">
              <div class="checkbox" :class="{ checked: agreeTerms }"></div>
              <span
                >Tôi đồng ý với <a href="#" class="terms-link">Điều khoản dịch vụ</a> và
                <a href="#" class="terms-link">Chính sách bảo mật</a></span
              >
            </div>
          </div>

          <div v-if="errorMessage" class="error-message">
            <i class="error-icon fas fa-exclamation-circle"></i>
            <span>{{ errorMessage }}</span>
          </div>

          <button type="submit" class="auth-button" :disabled="isLoading || !agreeTerms">
            <div class="button-content">
              <span class="button-text">
                {{ isLoading ? "Đang đăng ký..." : "Đăng ký" }}
              </span>
              <div v-if="isLoading" class="button-loader"></div>
            </div>
          </button>
        </form>

        <div class="social-login">
          <div class="social-divider">Hoặc đăng ký với</div>
          <div class="social-buttons">
            <div class="social-button google" @click="registerWithGoogle">
              <img
                src="https://www.google.com/favicon.ico"
                alt="Google Logo"
                class="social-logo"
              />
            </div>
            <div class="social-button facebook" @click="registerWithFacebook">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg"
                alt="Facebook Logo"
                class="social-logo"
              />
            </div>
            <div class="social-button apple" @click="registerWithApple">
              <img
                src="https://www.apple.com/favicon.ico"
                alt="Apple Logo"
                class="social-logo"
              />
            </div>
          </div>
        </div>

        <p class="auth-switch">
          Đã có tài khoản?
          <router-link to="/login" class="auth-link">Đăng nhập ngay</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { useAuthStore } from "../stores/auth";

export default {
  name: "RegisterView",
  data() {
    return {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      showPassword: false,
      showConfirmPassword: false,
      agreeTerms: false,
      isLoading: false,
      errorMessage: "",
    };
  },
  mounted() {
    // Ẩn sidebar và playbar khi vào trang đăng ký
    this.hideLayoutElements();
  },
  beforeUnmount() {
    // Hiện lại sidebar và playbar khi rời trang
    this.showLayoutElements();
  },
  methods: {
    async handleRegister() {
      // Validate mật khẩu
      if (this.password !== this.confirmPassword) {
        this.errorMessage = "Mật khẩu xác nhận không khớp";
        this.showErrorAnimation();
        return;
      }

      if (this.password.length < 6) {
        this.errorMessage = "Mật khẩu phải có ít nhất 6 ký tự";
        this.showErrorAnimation();
        return;
      }

      this.isLoading = true;
      this.errorMessage = "";

      try {
        console.log("Sending POST to http://localhost:5000/api/auth/register with:", {
          username: this.username,
          email: this.email,
          password: this.password,
        });

        const res = await axios.post("http://localhost:5000/api/auth/register", {
          username: this.username,
          email: this.email,
          password: this.password,
        });

        console.log("Response:", res.data);
        const authStore = useAuthStore();
        authStore.setUser(res.data.user, res.data.token);

        // Hiệu ứng thành công
        this.showSuccessAnimation();

        // Hiện lại layout elements trước khi chuyển trang
        this.showLayoutElements();

        // Chuyển hướng sau 1.5 giây
        setTimeout(() => {
          this.$router.push("/");
        }, 1500);
      } catch (err) {
        this.errorMessage = err.response?.data?.message || "Đăng ký thất bại";
        this.showErrorAnimation();
        console.error("Error details:", {
          status: err.response?.status,
          statusText: err.response?.statusText,
          data: err.response?.data,
          message: err.message,
        });
      } finally {
        this.isLoading = false;
      }
    },

    registerWithGoogle() {
      // Chuyển hướng đến endpoint OAuth Google
      window.location.href = "/api/auth/google";
    },

    registerWithFacebook() {
      // Chuyển hướng đến endpoint OAuth Facebook
      window.location.href = "/api/auth/facebook";
    },

    registerWithApple() {
      // Chuyển hướng đến endpoint OAuth Apple
      window.location.href = "/api/auth/apple";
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

      // Thêm class đặc biệt cho body để ẩn layout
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

      // Xóa class đặc biệt khỏi body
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

/* Ẩn layout elements khi ở trang login/register */
body.login-page-active .sidebar,
body.login-page-active .navigation,
body.login-page-active nav,
body.login-page-active .playbar,
body.login-page-active .player,
body.login-page-active .music-player,
body.login-page-active footer {
  display: none !important;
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
  max-width: 450px;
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
  gap: 20px;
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

.terms-agreement {
  margin: 10px 0;
}

.remember-me {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: #aaa;
  cursor: pointer;
  transition: color 0.3s ease;
  font-size: 14px;
  line-height: 1.4;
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
  flex-shrink: 0;
  margin-top: 2px;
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

.terms-link {
  color: #1db954;
  text-decoration: none;
  transition: color 0.3s ease;
}

.terms-link:hover {
  color: #1ed760;
  text-decoration: underline;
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
  opacity: 0.5;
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

.social-login {
  margin-top: 25px;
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
  gap: 15px;
  justify-content: center;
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
  margin-top: 25px;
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
    gap: 10px;
  }

  .social-button {
    max-width: 100%;
    width: 50px;
    height: 50px;
  }

  .remember-me {
    font-size: 13px;
  }

  .login-page {
    padding: 10px;
  }
}
</style>
