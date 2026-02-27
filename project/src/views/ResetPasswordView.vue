<template>
  <div class="reset-password-page">
    <div class="background-animation">
      <div class="floating-element"></div>
      <div class="floating-element"></div>
      <div class="floating-element"></div>
    </div>

    <div class="auth-container">
      <div class="auth-card">
        <div class="logo-section">
          <div class="logo">
            <i class="fas fa-lock"></i>
          </div>
          <h1 class="auth-title">Đặt lại mật khẩu</h1>
          <p class="auth-subtitle">Nhập mật khẩu mới cho tài khoản của bạn</p>
        </div>

        <form @submit.prevent="handleResetPassword" class="auth-form">
          <div class="input-group">
            <i class="input-icon fas fa-lock"></i>
            <input
              v-model="newPassword"
              :type="showPassword ? 'text' : 'password'"
              class="auth-input"
              placeholder="Mật khẩu mới"
              required
              minlength="6"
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
              placeholder="Xác nhận mật khẩu mới"
              required
              minlength="6"
            />
            <span class="input-highlight"></span>
            <i
              class="password-toggle"
              :class="showConfirmPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"
              @click="showConfirmPassword = !showConfirmPassword"
            ></i>
          </div>

          <div v-if="passwordError" class="error-message">
            <i class="error-icon fas fa-exclamation-circle"></i>
            <span>{{ passwordError }}</span>
          </div>

          <div v-if="errorMessage" class="error-message">
            <i class="error-icon fas fa-exclamation-circle"></i>
            <span>{{ errorMessage }}</span>
          </div>

          <div v-if="successMessage" class="success-message">
            <i class="success-icon fas fa-check-circle"></i>
            <span>{{ successMessage }}</span>
          </div>

          <button type="submit" class="auth-button" :disabled="isLoading || !isFormValid">
            <div class="button-content">
              <span class="button-text">
                {{ isLoading ? "Đang cập nhật..." : "Đặt lại mật khẩu" }}
              </span>
              <div v-if="isLoading" class="button-loader"></div>
            </div>
          </button>
        </form>

        <div class="auth-options">
          <router-link to="/login" class="back-to-login">
            <i class="fas fa-arrow-left"></i>
            Quay lại đăng nhập
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { useRouter } from "vue-router";

export default {
  name: "ResetPasswordView",
  data() {
    return {
      newPassword: "",
      confirmPassword: "",
      showPassword: false,
      showConfirmPassword: false,
      isLoading: false,
      errorMessage: "",
      successMessage: "",
      passwordError: "",
      token: "",
    };
  },
  computed: {
    isFormValid() {
      return this.newPassword.length >= 6 && 
             this.confirmPassword.length >= 6 && 
             this.newPassword === this.confirmPassword &&
             this.token;
    }
  },
  watch: {
    confirmPassword() {
      this.validatePasswords();
    },
    newPassword() {
      this.validatePasswords();
    }
  },
  async mounted() {
    this.token = this.$route.query.token;
    
    if (!this.token) {
      this.errorMessage = "Token không hợp lệ";
      return;
    }

    // Verify token
    try {
      await axios.get(`/api/auth/verify-reset-token/${this.token}`);
    } catch (err) {
      this.errorMessage = "Token không hợp lệ hoặc đã hết hạn";
      console.error("Token verification error:", err);
    }

    this.hideLayoutElements();
  },
  beforeUnmount() {
    this.showLayoutElements();
  },
  methods: {
    validatePasswords() {
      if (this.confirmPassword && this.newPassword !== this.confirmPassword) {
        this.passwordError = "Mật khẩu xác nhận không khớp";
      } else if (this.newPassword && this.newPassword.length < 6) {
        this.passwordError = "Mật khẩu phải có ít nhất 6 ký tự";
      } else {
        this.passwordError = "";
      }
    },

    async handleResetPassword() {
      if (!this.isFormValid) return;

      this.isLoading = true;
      this.errorMessage = "";
      this.successMessage = "";

      try {
        const res = await axios.post("/api/auth/reset-password", {
          token: this.token,
          newPassword: this.newPassword,
        });

        this.successMessage = res.data.message;
        this.showSuccessAnimation();

        // Redirect to login after 3 seconds
        setTimeout(() => {
          this.$router.push("/login");
        }, 3000);
      } catch (err) {
        this.errorMessage = err.response?.data?.message || "Có lỗi xảy ra";
        this.showErrorAnimation();
        console.error("Reset password error:", err);
      } finally {
        this.isLoading = false;
      }
    },

    hideLayoutElements() {
      const sidebar = document.querySelector(".sidebar, .navigation, nav");
      if (sidebar) {
        sidebar.style.display = "none";
        this.originalSidebarDisplay = sidebar.style.display;
      }

      const playbar = document.querySelector(".playbar, .player, .music-player, footer");
      if (playbar) {
        playbar.style.display = "none";
        this.originalPlaybarDisplay = playbar.style.display;
      }

      document.body.classList.add("login-page-active");
    },

    showLayoutElements() {
      const sidebar = document.querySelector(".sidebar, .navigation, nav");
      if (sidebar) {
        sidebar.style.display = this.originalSidebarDisplay || "block";
      }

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
.reset-password-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 50%, #16213e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

/* Ẩn layout elements khi ở trang reset password */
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

.success-message {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #1db954;
  font-size: 14px;
  padding: 12px 15px;
  background: rgba(29, 185, 84, 0.1);
  border-radius: 10px;
  border-left: 4px solid #1db954;
  animation: fadeIn 0.4s ease;
}

.success-icon {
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

.auth-options {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 30px;
  font-size: 14px;
}

.back-to-login {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #1db954;
  text-decoration: none;
  transition: color 0.3s ease;
}

.back-to-login:hover {
  color: #1ed760;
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

  .reset-password-page {
    padding: 10px;
  }

  .auth-container {
    max-width: 100%;
  }
}
</style>

