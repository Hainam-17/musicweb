<template>
  <div
    class="bg-spotify-dark-gray border-t border-spotify-light-gray px-4 py-3 flex items-center justify-between"
  >
    <!-- Song Info -->
    <div class="flex items-center gap-4 w-80">
      <div
        class="w-14 h-14 bg-spotify-light-gray rounded flex items-center justify-center"
      >
        <img
          v-if="currentSong?.cover"
          :src="currentSong.cover"
          :alt="currentSong.title"
          class="w-full h-full object-cover rounded"
        />
        <svg
          v-else
          class="w-6 h-6 text-spotify-text-gray"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
          />
        </svg>
      </div>
      <div v-if="currentSong" class="min-w-0">
        <p class="text-white text-sm font-medium truncate">{{ currentSong.title }}</p>
        <p class="text-spotify-text-gray text-xs truncate">{{ currentSong.artist }}</p>
      </div>
      <button
        v-if="currentSong"
        class="text-spotify-text-gray hover:text-white transition-colors"
        aria-label="Like song"
      >
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
          />
        </svg>
      </button>
    </div>

    <!-- Player Controls -->
    <div class="flex flex-col items-center gap-2 flex-1 max-w-md">
      <!-- Control Buttons -->
      <div class="flex items-center gap-4">
        <!-- Shuffle -->
        <button
          @click="playerStore.toggleShuffle()"
          class="text-spotify-text-gray hover:text-white transition-colors"
          :class="{ 'text-spotify-green': shuffleMode }"
          aria-label="Toggle shuffle"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M15.69 3.38a1 1 0 011.41 0l2.12 2.12a1 1 0 010 1.41l-2.12 2.12a1 1 0 01-1.41-1.41L16.38 7H15a5 5 0 00-4.58 3.08l-2.84-2.84a1 1 0 011.41-1.41l2.12 2.12A3 3 0 0115 5h1.38l-.69-.69a1 1 0 010-1.42zm-2.84 9.5l2.84 2.84a1 1 0 01-1.41 1.41l-2.12-2.12A3 3 0 019 15H3a1 1 0 110-2h6a5 5 0 004.58-3.08l2.84 2.84a1 1 0 01-1.41 1.41l-2.12-2.12a1 1 0 010-1.41 1 1 0 011.41 0z"
              clip-rule="evenodd"
            />
          </svg>
        </button>

        <!-- Previous Song -->
        <button
          @click="playerStore.previousSong()"
          class="text-spotify-text-gray hover:text-white transition-colors"
          :disabled="!hasPreviousSong && repeatMode !== 'all'"
          aria-label="Previous song"
        >
          <!-- Icon Previous (skip previous) -->
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M6 4a1 1 0 0 0-1 1v14a1 1 0 1 0 2 0v-5.382l8.447 5.059A1 1 0 0 0 17 18.764V5.236a1 1 0 0 0-1.553-.853L7 9.441V5a1 1 0 0 0-1-1Z"
            />
          </svg>
        </button>

        <!-- Play/Pause -->
        <button
          @click="playerStore.togglePlay()"
          class="w-8 h-8 bg-white text-black rounded-full flex items-center justify-center hover:scale-110 transition-transform"
          :disabled="!currentSong"
          aria-label="Play or pause"
        >
          <svg
            v-if="!isPlaying"
            class="w-4 h-4 ml-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M8 5v10l8-5-8-5z" />
          </svg>
          <svg v-else class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
              clip-rule="evenodd"
            />
          </svg>
        </button>

        <!-- Next Song -->
        <button
          @click="playerStore.nextSong()"
          class="text-spotify-text-gray hover:text-white transition-colors"
          :disabled="!hasNextSong && repeatMode !== 'all'"
          aria-label="Next song"
        >
          <!-- Icon Next (skip next) -->
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M18 20a1 1 0 0 0 1-1V5a1 1 0 1 0-2 0v4.441l-8.447-5.059A1 1 0 0 0 7 5.236v13.528a1 1 0 0 0 1.553.853L17 14.382V19a1 1 0 0 0 1 1Z"
            />
          </svg>
        </button>

        <!-- Repeat -->
        <button
          @click="playerStore.toggleRepeat()"
          class="relative text-spotify-text-gray hover:text-white transition-colors"
          :class="{ 'text-spotify-green': repeatMode !== 'off' }"
          aria-label="Toggle repeat mode"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
              clip-rule="evenodd"
            />
          </svg>
          <!-- hiển thị số 1 khi repeatMode === 'one' -->
          <span
            v-if="repeatMode === 'one'"
            class="absolute text-[10px] font-bold text-spotify-green -bottom-1 -right-1"
          >
            1
          </span>
        </button>

        <!-- Add to Playlist -->
        <button
          @click="openPlaylistModal"
          class="text-spotify-text-gray hover:text-spotify-green transition-colors"
          aria-label="Add to playlist"
          title="Thêm vào playlist"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
              clip-rule="evenodd"
            />
          </svg>
        </button>

        <!-- Comments -->
        <button
          @click="openCommentModal"
          class="text-spotify-text-gray hover:text-spotify-green transition-colors"
          aria-label="Comments"
          title="Bình luận"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z"
              clip-rule="evenodd"
            />
          </svg>
        </button>
      </div>

      <!-- Progress Bar -->
      <div class="flex items-center gap-2 w-full">
        <span class="text-xs text-spotify-text-gray min-w-[40px] text-right">
          {{ formatTime(currentTime) }}
        </span>
        <div class="flex-1 group">
          <div
            class="h-1 bg-spotify-light-gray rounded-full overflow-hidden cursor-pointer"
            @click="handleSeek"
            ref="progressBar"
          >
            <div
              class="h-full bg-spotify-green transition-all duration-100"
              :style="{ width: currentProgress + '%' }"
            ></div>
          </div>
        </div>
        <span class="text-xs text-spotify-text-gray min-w-[40px]">
          {{ formatTime(duration) }}
        </span>
      </div>
    </div>

    <!-- Volume Controls -->
    <div class="flex items-center gap-2 w-80 justify-end">
      <button class="text-spotify-text-gray hover:text-white transition-colors">
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M3 4a1 1 0 000 2v9a2 2 0 002 2h1a1 1 0 100-2H5V6a1 1 0 01-1-1V4a1 1 0 000-2H3zm3 1a1 1 0 000 2v9a2 2 0 002 2h1a1 1 0 100-2H8V6a1 1 0 01-1-1V4a1 1 0 000-2H6z"
            clip-rule="evenodd"
          />
        </svg>
      </button>

      <button
        @click="toggleMute"
        class="text-spotify-text-gray hover:text-white transition-colors"
        aria-label="Toggle mute"
      >
        <svg v-if="volume > 0.5" class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.824L4.25 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.25l4.133-3.824A1 1 0 019.383 3.076zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 11-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z"
            clip-rule="evenodd"
          />
        </svg>
        <svg
          v-else-if="volume > 0"
          class="w-4 h-4"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fill-rule="evenodd"
            d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.824L4.25 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.25l4.133-3.824A1 1 0 019.383 3.076zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 11-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414z"
            clip-rule="evenodd"
          />
        </svg>
        <svg v-else class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.824L4.25 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.25l4.133-3.824A1 1 0 019.383 3.076zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z"
            clip-rule="evenodd"
          />
        </svg>
      </button>

      <div class="w-24 group">
        <input
          type="range"
          min="0"
          max="100"
          :value="volume * 100"
          @input="handleVolumeChange"
          class="w-full h-1 bg-spotify-light-gray rounded-full appearance-none cursor-pointer slider"
          aria-label="Volume control"
        />
      </div>
    </div>

    <!-- Hidden Audio Element -->
    <audio
      ref="audioRef"
      @loadedmetadata="handleLoadedMetadata"
      @timeupdate="handleTimeUpdate"
      @ended="handleSongEnd"
      :src="currentSong?.url"
    ></audio>

    <!-- Playlist Modal -->
    <div
      v-if="showPlaylistModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-spotify-dark-gray p-6 rounded-lg w-80">
        <h3 class="text-lg font-bold text-white mb-4">Chọn playlist</h3>
        <ul>
          <li
            v-for="pl in playlists"
            :key="pl._id"
            class="flex items-center justify-between py-2 border-b border-gray-700"
          >
            <span class="text-white">{{ pl.name }}</span>
            <button
              @click="addSongToPlaylist(pl._id)"
              class="text-spotify-green hover:text-spotify-green-light transition-colors"
            >
              Thêm
            </button>
          </li>
        </ul>
        <button
          @click="showPlaylistModal = false"
          class="mt-4 w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg"
        >
          Đóng
        </button>
      </div>
    </div>

    <!-- Comment Modal -->
    <div
      v-if="showCommentModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-spotify-dark-gray rounded-lg w-full max-w-2xl max-h-[80vh] mx-4">
        <CommentList
          v-if="currentSong"
          :songId="currentSong._id"
          @close="showCommentModal = false"
          @login="handleLoginRedirect"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from "vue";
import { usePlayerStore } from "../stores/player";
import { useAuthStore } from "../stores/auth";
import CommentList from "./CommentList.vue";
import axios from "axios";

const playerStore = usePlayerStore();
const authStore = useAuthStore();

const audioRef = ref(null);
const progressBar = ref(null);
const lastVolume = ref(0.7);

const currentSong = computed(() => playerStore.currentSong);
const isPlaying = computed(() => playerStore.isPlaying);
const volume = computed(() => playerStore.volume);
const currentTime = computed(() => playerStore.currentTime);
const duration = computed(() => playerStore.duration);
const currentProgress = computed(() => playerStore.currentProgress);
const hasPreviousSong = computed(() => playerStore.hasPreviousSong);
const hasNextSong = computed(() => playerStore.hasNextSong);
const repeatMode = computed(() => playerStore.repeatMode);
const shuffleMode = computed(() => playerStore.shuffleMode);

// ================= API CONFIG =================
// dùng base /api (playlistRoutes được mount tại /api/playlists)
const token = authStore.token || localStorage.getItem("token");
const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: token ? { Authorization: `Bearer ${token}` } : {},
});

// ================= PLAYLIST =================
const showPlaylistModal = ref(false);
const playlists = ref([]);

// ================= COMMENTS =================
const showCommentModal = ref(false);

// mở modal -> load playlists từ /api/playlists
const openPlaylistModal = async () => {
  if (!currentSong.value) return;
  await loadPlaylists();
  showPlaylistModal.value = true;
};

// load playlists (từ collection playlists)
const loadPlaylists = async () => {
  try {
    const res = await api.get("/playlists");
    // đảm bảo songs có url tuyệt đối
    playlists.value = (res.data || []).map((pl) => ({
      ...pl,
      songs: (pl.songs || []).map((s) => ({
        ...s,
        url: s.filePath ? `http://localhost:5000/uploads/${s.filePath}` : s.url || null,
        cover: s.coverImage
          ? `http://localhost:5000/uploads/${s.coverImage}`
          : s.cover || null,
      })),
    }));
  } catch (err) {
    console.error("Load playlists error:", err);
    playlists.value = [];
  }
};

// thêm bài vào playlist đã chọn
const addSongToPlaylist = async (playlistId) => {
  try {
    if (!currentSong.value) return;
    const songId = currentSong.value._id;

    // POST /api/playlists/:id/songs
    await api.post(`/playlists/${playlistId}/songs`, { songId });

    // reload UI
    await loadPlaylists();
    showPlaylistModal.value = false;
    alert("✅ Đã thêm vào playlist!");
  } catch (err) {
    console.error("Add to playlist error:", err);
    const msg = err.response?.data?.message || "Không thể thêm vào playlist";
    alert(msg);
  }
};

// mở modal comment
const openCommentModal = () => {
  if (!currentSong.value) return;
  showCommentModal.value = true;
};

// xử lý redirect đến login
const handleLoginRedirect = () => {
  showCommentModal.value = false;
  // Có thể emit event để parent component xử lý navigation
  // hoặc sử dụng router để navigate đến login page
  window.location.href = '/login';
};

// ================= AUDIO =================
onMounted(() => {
  audioRef.value = new Audio();
  playerStore.setAudioElement(audioRef.value);
  audioRef.value.volume = volume.value;

  audioRef.value.addEventListener("loadedmetadata", handleLoadedMetadata);
  audioRef.value.addEventListener("timeupdate", handleTimeUpdate);
  audioRef.value.addEventListener("ended", handleSongEnd);
});

onUnmounted(() => {
  if (audioRef.value) {
    audioRef.value.removeEventListener("loadedmetadata", handleLoadedMetadata);
    audioRef.value.removeEventListener("timeupdate", handleTimeUpdate);
    audioRef.value.removeEventListener("ended", handleSongEnd);
  }
});

watch(isPlaying, (newIsPlaying) => {
  if (audioRef.value) {
    if (newIsPlaying) {
      audioRef.value.play().catch((error) => console.error("Play error:", error));
    } else {
      audioRef.value.pause();
    }
  }
});

watch(currentSong, async (newSong) => {
  if (newSong && audioRef.value) {
    // đảm bảo src được set chính xác (song.url phải là absolute)
    audioRef.value.src = newSong.url;
    await nextTick();
    if (playerStore.isPlaying) {
      audioRef.value.play().catch((error) => console.error("Play error:", error));
    }
  }
});

watch(volume, (newVolume) => {
  if (audioRef.value) {
    audioRef.value.volume = newVolume;
  }
});

const handleLoadedMetadata = () => {
  if (audioRef.value) {
    playerStore.setDuration(audioRef.value.duration);
  }
};

const handleTimeUpdate = () => {
  if (audioRef.value) {
    playerStore.setCurrentTime(audioRef.value.currentTime);
  }
};

const handleSongEnd = () => {
  if (playerStore.repeatMode === "one") {
    audioRef.value.currentTime = 0;
    audioRef.value.play().catch((error) => console.error("Play error:", error));
  } else {
    playerStore.nextSong();
  }
};

const handleSeek = (event) => {
  if (progressBar.value) {
    const rect = progressBar.value.getBoundingClientRect();
    const percentage = ((event.clientX - rect.left) / rect.width) * 100;
    playerStore.seekTo(percentage);
  }
};

const handleVolumeChange = (event) => {
  const newVolume = event.target.value / 100;
  playerStore.setVolume(newVolume);
  if (newVolume > 0) {
    lastVolume.value = newVolume;
  }
};

const toggleMute = () => {
  if (playerStore.volume > 0) {
    lastVolume.value = playerStore.volume;
    playerStore.setVolume(0);
  } else {
    playerStore.setVolume(lastVolume.value);
  }
};

const formatTime = (time) => {
  if (!time || isNaN(time)) return "0:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};
</script>

<style scoped>
.slider::-webkit-slider-thumb {
  appearance: none;
  height: 12px;
  width: 12px;
  border-radius: 50%;
  background: #1db954;
  cursor: pointer;
}

.slider::-moz-range-thumb {
  height: 12px;
  width: 12px;
  border-radius: 50%;
  background: #1db954;
  cursor: pointer;
  border: none;
}

.group:hover .slider::-webkit-slider-thumb {
  background: #1ed760;
}

.group:hover .slider::-moz-range-thumb {
  background: #1ed760;
}
</style>
