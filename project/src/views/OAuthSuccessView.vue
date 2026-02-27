<template>
  <div class="oauth-success-page">
    <div class="background-animation">
      <div class="floating-element"></div>
      <div class="floating-element"></div>
      <div class="floating-element"></div>
    </div>

    <div class="success-container">
      <div class="success-card">
        <div class="success-icon">
          <i class="fas fa-check-circle"></i>
        </div>

        <h1 class="success-title">Đăng nhập thành công!</h1>
        <p class="success-message">Chào mừng bạn đến với MusicWeb</p>

        <div v-if="isLoading" class="loading-spinner">
          <div class="spinner"></div>
          <p>Đang chuyển hướng...</p>
        </div>

        <div v-else-if="error" class="error-message">
          <i class="fas fa-exclamation-triangle"></i>
          <p>{{ error }}</p>
          <router-link to="/login" class="retry-button"> Thử lại </router-link>
        </div>

        <!-- ✅ THÊM: Debug info -->
        <div v-if="debugInfo" class="debug-info">
          <p><strong>Debug Info:</strong></p>
          <p>Token: {{ debugInfo.token ? "✅ Received" : "❌ Missing" }}</p>
          <p>User Data: {{ debugInfo.userData ? "✅ Received" : "❌ Missing" }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useAuthStore } from "../stores/auth";
import { useRouter } from "vue-router";

export default {
  name: "OAuthSuccessView",
  data() {
    return {
      isLoading: true,
      error: null,
      debugInfo: null,
    };
  },
  async mounted() {
    console.log("🎯 OAuthSuccessView mounted");

    try {
      const token = this.$route.query.token;
      const userData = this.$route.query.user;

      // ✅ DEBUG: Hiển thị thông tin nhận được
      this.debugInfo = {
        token: !!token,
        userData: !!userData,
        fullQuery: this.$route.query,
      };

      console.log("🔑 OAuth Callback - Token:", token ? "Received" : "Missing");
      console.log("👤 OAuth Callback - User Data:", userData);
      console.log("📋 Full Query:", this.$route.query);

      if (!token) {
        this.error = "Thiếu token đăng nhập. Vui lòng thử lại.";
        this.isLoading = false;
        return;
      }

      const authStore = useAuthStore();
      const router = useRouter();

      // ✅ Xử lý social login
      console.log("🔄 Processing social login...");
      const success = await authStore.handleSocialLoginSuccess(token);

      if (success) {
        console.log("✅ Social login processed successfully");

        // Hiệu ứng thành công
        this.showSuccessAnimation();

        // ✅ CHUYỂN HƯỚNG NGAY LẬP TỨC - không chờ timeout
        console.log("🔄 Redirecting to home page immediately...");
        router.push("/");
      } else {
        console.error("❌ Social login failed in auth store");
        this.error = "Đăng nhập thất bại. Vui lòng thử lại.";
        this.isLoading = false;
      }
    } catch (err) {
      console.error("❌ OAuth success error:", err);
      this.error = "Lỗi xử lý đăng nhập: " + (err.message || "Vui lòng thử lại.");
      this.isLoading = false;
    }
  },
  methods: {
    showSuccessAnimation() {
      const icon = document.querySelector(".success-icon");
      if (icon) {
        icon.classList.add("success-pulse");
      }
    },
  },
};
</script>

<style scoped>
.oauth-success-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 50%, #16213e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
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

.success-container {
  width: 100%;
  max-width: 500px;
  z-index: 1;
}

.success-card {
  background: rgba(15, 15, 15, 0.95);
  border-radius: 20px;
  padding: 40px 35px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(15px);
  text-align: center;
  animation: cardEntrance 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
  position: relative;
  overflow: hidden;
}

.success-card::before {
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

.success-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #1db954, #1ed760);
  border-radius: 50%;
  margin-bottom: 20px;
  box-shadow: 0 10px 25px rgba(29, 185, 84, 0.4);
}

.success-icon i {
  font-size: 40px;
  color: white;
}

.success-title {
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(45deg, #1db954, #1ed760);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 10px;
}

.success-message {
  color: #aaa;
  font-size: 16px;
  margin-bottom: 30px;
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(29, 185, 84, 0.3);
  border-top: 4px solid #1db954;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.error-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  color: #ff6b6b;
}

.error-message i {
  font-size: 40px;
}

.retry-button {
  background: linear-gradient(45deg, #1db954, #1ed760);
  color: white;
  padding: 12px 24px;
  border-radius: 25px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.retry-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(29, 185, 84, 0.5);
}

/* ✅ THÊM: Debug info styles */
.debug-info {
  margin-top: 20px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  font-size: 12px;
  text-align: left;
}

.debug-info p {
  margin: 5px 0;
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

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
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

.success-pulse {
  animation: successPulse 0.6s ease;
}

@keyframes successPulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}

/* Responsive */
@media (max-width: 480px) {
  .success-card {
    padding: 30px 25px;
  }

  .success-title {
    font-size: 24px;
  }

  .success-icon {
    width: 60px;
    height: 60px;
  }

  .success-icon i {
    font-size: 30px;
  }

  .debug-info {
    font-size: 10px;
    padding: 10px;
  }
}
</style>
