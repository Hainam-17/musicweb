<template>
  <div
    class="min-h-screen bg-gradient-to-b from-spotify-light-gray to-spotify-black px-6 py-8"
  >
    <div class="max-w-4xl mx-auto">
      <!-- Profile Header -->
      <div class="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-8 mb-8">
        <div class="flex items-center gap-6">
          <div
            class="w-32 h-32 bg-spotify-light-gray rounded-full flex items-center justify-center"
          >
            <svg class="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                clip-rule="evenodd"
              />
            </svg>
          </div>
          <div>
            <p class="text-white text-sm uppercase tracking-wide">Hồ sơ</p>
            <h1 class="text-5xl font-bold text-white mb-2">{{ user.username }}</h1>
            <p class="text-gray-200">{{ user.email }}</p>
            <p class="text-gray-300 text-sm">
              {{ uploadedSongs.length }} bài hát đã tải lên
            </p>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center gap-4 mb-8">
        <button @click="showUpload = true" class="btn-primary flex items-center gap-2">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
              clip-rule="evenodd"
            />
          </svg>
          Tải lên bài hát
        </button>
        <button @click="logout" class="btn-secondary flex items-center gap-2">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 01-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
              clip-rule="evenodd"
            />
          </svg>
          Đăng xuất
        </button>
      </div>

      <!-- User's Uploaded Songs -->
      <div class="bg-spotify-dark-gray rounded-lg p-6">
        <h2 class="text-2xl font-bold text-white mb-6">Bài hát của bạn</h2>

        <div v-if="uploadedSongs.length > 0">
          <ul class="space-y-4">
            <li
              v-for="(song, index) in uploadedSongs"
              :key="song._id"
              class="flex items-center justify-between bg-spotify-black p-3 rounded-lg"
            >
              <div>
                <p class="text-white font-semibold">{{ song.title }}</p>
                <p class="text-gray-400 text-sm">{{ song.artist }}</p>
              </div>

              <div class="flex items-center gap-3">
                <button
                  @click="playSong(song, index)"
                  class="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600"
                >
                  ▶ Play
                </button>
                <button
                  @click="deleteSong(song._id)"
                  class="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600"
                >
                  🗑 Xóa
                </button>
              </div>
            </li>
          </ul>
        </div>

        <div v-else class="text-center py-12">
          <svg
            class="w-16 h-16 mx-auto text-spotify-text-gray mb-4"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
            />
          </svg>
          <h3 class="text-xl font-medium text-white mb-2">Chưa có bài hát nào</h3>
          <p class="text-spotify-text-gray mb-4">Tải lên bài hát đầu tiên của bạn</p>
          <button @click="showUpload = true" class="btn-primary">Tải lên ngay</button>
        </div>
      </div>
    </div>

    <!-- Upload Modal -->
    <UploadSong
      v-if="showUpload"
      @close="showUpload = false"
      @upload-success="handleUploadSuccess"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { usePlayerStore } from "../stores/player";
import axios from "axios";
import UploadSong from "../components/UploadSong.vue";

const router = useRouter();
const authStore = useAuthStore();
const playerStore = usePlayerStore();
const showUpload = ref(false);
const errorMessage = ref("");

const user = computed(() => authStore.currentUser);
const uploadedSongs = ref([]);

// ✅ axios instance có token
const api = axios.create({
  baseURL: "http://localhost:5000/api",
});
api.interceptors.request.use((config) => {
  const token = authStore.token || localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 🔄 Load songs do user upload
const loadUserSongs = async () => {
  try {
    errorMessage.value = "";
    const response = await api.get("/songs", {
      params: { uploadedBy: user.value?._id },
    });
    uploadedSongs.value = response.data.map((song) => ({
      _id: song._id,
      title: song.title,
      artist: song.artist,
      album: song.album || "Single",
      duration: song.duration,
      url: `http://localhost:5000/uploads/${song.filePath}`,
      cover: song.coverImage ? `http://localhost:5000/uploads/${song.coverImage}` : null,
      uploadedBy: song.uploadedBy?._id,
    }));
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || "Không thể tải danh sách bài hát";
  }
};

// 🎵 Play song
const playSong = (song, index) => {
  playerStore.loadPlaylist(uploadedSongs.value);
  playerStore.playSong(song, index);
};

// 🗑️ Delete song
const deleteSong = async (songId) => {
  if (!confirm("Bạn có chắc muốn xoá bài hát này?")) return;
  try {
    await api.delete(`/songs/${songId}`);
    // Xoá khỏi UI
    uploadedSongs.value = uploadedSongs.value.filter((s) => s._id !== songId);
    alert("Xoá bài hát thành công!");
  } catch (err) {
    console.error("Lỗi xoá bài hát:", err);
    alert("Không thể xoá bài hát (chưa đăng nhập hoặc token hết hạn).");
  }
};

// Upload thành công → reload list
const handleUploadSuccess = () => {
  showUpload.value = false;
  loadUserSongs();
};

// 🚪 Logout
const logout = () => {
  authStore.logout();
  router.push("/login");
};

// 🚀 Khi load trang
onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push("/login");
    return;
  }
  await loadUserSongs();
});
</script>
