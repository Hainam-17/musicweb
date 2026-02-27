<template>
  <header
    class="bg-spotify-dark-gray bg-opacity-90 backdrop-blur-sm px-6 py-4 flex items-center justify-between sticky top-0 z-40"
  >
    <!-- Navigation Buttons -->
    <div class="flex items-center gap-4">
      <button
        @click="$router.go(-1)"
        class="w-8 h-8 bg-black bg-opacity-70 rounded-full flex items-center justify-center hover:bg-opacity-90 transition-colors"
      >
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
            clip-rule="evenodd"
          />
        </svg>
      </button>
      <button
        @click="$router.go(1)"
        class="w-8 h-8 bg-black bg-opacity-70 rounded-full flex items-center justify-center hover:bg-opacity-90 transition-colors"
      >
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
            clip-rule="evenodd"
          />
        </svg>
      </button>
    </div>

    <!-- Search Bar -->
    <div class="flex-1 max-w-md mx-8 relative">
      <div class="relative">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Tìm kiếm bài hát, nghệ sĩ..."
          @input="searchSongs"
          @keyup.enter="searchSongs"
          class="w-full bg-white text-black rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-spotify-green"
        />

        <svg
          class="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fill-rule="evenodd"
            d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
            clip-rule="evenodd"
          />
        </svg>
      </div>

      <!-- 🔽 Dropdown Search Results -->
      <div
        v-if="showDropdown && searchResults.length > 0"
        class="absolute left-0 right-0 mt-2 bg-spotify-dark-gray rounded-lg shadow-lg border border-spotify-light-gray z-50 max-h-64 overflow-y-auto"
      >
        <ul>
          <li
            v-for="song in searchResults"
            :key="song._id"
            @click="selectSong(song)"
            class="px-4 py-2 text-white hover:bg-gray-700 cursor-pointer flex items-center gap-3"
          >
            <img
              v-if="song.cover"
              :src="`http://localhost:5000${song.cover}`"
              alt="cover"
              class="w-10 h-10 rounded object-cover"
            />
            <div>
              <p class="font-medium">{{ song.title }}</p>
              <p class="text-sm text-gray-400">{{ song.artist }}</p>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <!-- User Menu -->
    <div class="flex items-center gap-4">
      <div v-if="!authStore.isAuthenticated" class="flex items-center gap-4">
        <router-link to="/register" class="btn-secondary text-sm"> Đăng ký </router-link>
        <router-link to="/login" class="btn-primary text-sm"> Đăng nhập </router-link>
      </div>

      <div v-else class="relative">
        <button
          @click="showUserMenu = !showUserMenu"
          class="flex items-center gap-2 px-3 py-2 bg-spotify-light-gray hover:bg-gray-600 rounded-full transition-colors"
        >
          <div
            class="w-8 h-8 bg-spotify-green rounded-full flex items-center justify-center"
          >
            <svg class="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                clip-rule="evenodd"
              />
            </svg>
          </div>
          <span class="text-white text-sm font-medium">{{
            authStore.currentUser?.name
          }}</span>
          <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clip-rule="evenodd"
            />
          </svg>
        </button>

        <!-- User Dropdown Menu -->
        <div
          v-if="showUserMenu"
          class="absolute right-0 top-full mt-2 w-48 bg-spotify-dark-gray rounded-lg shadow-lg border border-spotify-light-gray z-50"
          @click.stop
        >
          <div class="p-3 border-b border-spotify-light-gray">
            <p class="text-white font-medium">{{ authStore.currentUser?.name }}</p>
            <p class="text-spotify-text-gray text-sm">
              {{ authStore.currentUser?.email }}
            </p>
          </div>
          <div class="py-2">
            <router-link
              to="/profile"
              @click="showUserMenu = false"
              class="flex items-center gap-3 px-4 py-2 text-spotify-text-gray hover:text-white hover:bg-spotify-light-gray transition-colors"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                  clip-rule="evenodd"
                />
              </svg>
              Hồ sơ
            </router-link>
            <router-link
              v-if="authStore.isAdmin"
              to="/admin"
              @click="showUserMenu = false"
              class="flex items-center gap-3 px-4 py-2 text-spotify-text-gray hover:text-white hover:bg-spotify-light-gray transition-colors"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z"
                  clip-rule="evenodd"
                />
              </svg>
              Dashboard Admin
            </router-link>
            <button
              @click="handleLogout"
              class="flex items-center gap-3 px-4 py-2 text-spotify-text-gray hover:text-white hover:bg-spotify-light-gray transition-colors w-full text-left"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 01-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
                  clip-rule="evenodd"
                />
              </svg>
              Đăng xuất
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Click outside to close menu -->
    <div
      v-if="showUserMenu"
      @click="showUserMenu = false"
      class="fixed inset-0 z-40"
    ></div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useAuthStore } from "../stores/auth";
import { usePlayerStore } from "../stores/player"; // 👈 thêm
import axios from "axios";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const playerStore = usePlayerStore(); // 👈 store phát nhạc
const router = useRouter();

const showUserDropdown = ref(false);
const searchQuery = ref("");
const searchResults = ref([]);
const showDropdown = ref(false);
const showUserMenu = ref(false);

// Search songs
const searchSongs = async () => {
  if (!searchQuery.value.trim()) {
    searchResults.value = [];
    showDropdown.value = false;
    return;
  }

  try {
    const response = await axios.get("http://localhost:5000/api/songs", {
      params: { query: searchQuery.value },
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    searchResults.value = response.data;
    showDropdown.value = true;
  } catch (error) {
    console.error("Search error:", error.message, error.response?.data);
    searchResults.value = [];
    showDropdown.value = false;
  }
};

// ✅ Khi click chọn bài hát trong dropdown
const selectSong = (song) => {
  console.log("Selected song:", song);

  // phát nhạc ngay lập tức
  playerStore.loadPlaylist([song]); // 👈 chỉ load 1 bài
  playerStore.playSong(song, 0);

  // reset search
  searchQuery.value = "";
  showDropdown.value = false;
};

// Hide dropdown khi click ngoài
const handleClickOutside = (event) => {
  if (!event.target.closest(".relative")) {
    showDropdown.value = false;
  }
};

onMounted(() => {
  document.addEventListener("click", handleClickOutside);

  const logout = handleLogout;
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});
const handleLogout = async () => {
  try {
    await authStore.logout(); // xoá state trong Pinia
    localStorage.removeItem("token"); // xoá token
    showUserMenu.value = false; // đóng dropdown menu
    router.push("/login"); // chuyển hướng login
  } catch (err) {
    console.error("Logout error:", err);
  }
};
</script>
