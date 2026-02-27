<template>
  <div class="flex h-screen bg-spotify-black text-white">
    <!-- Sidebar -->
    <Sidebar />

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Header -->
      <Header />

      <!-- Main View -->
      <main class="flex-1 overflow-y-auto">
        <router-view />
      </main>
    </div>

    <!-- Music Player -->
    <Player class="fixed bottom-0 left-0 right-0 z-50" />
  </div>
</template>

<script setup>
import { onMounted } from "vue";
import { useAuthStore } from "./stores/auth";
import Header from "./components/Header.vue";
import Sidebar from "./components/Sidebar.vue";
import Player from "./components/Player.vue";

const authStore = useAuthStore();

onMounted(() => {
  // Khởi tạo auth state ngay khi app load
  authStore.initializeAuth();
  console.log("🔄 App mounted - Auth initialized:", authStore.isAuthenticated);

  document.title = "Sportifree - Nghe nhạc miễn phí";
});
</script>
