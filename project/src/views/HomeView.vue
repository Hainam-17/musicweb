<template>
  <!-- 📌 Playlist Modal -->
  <div
    v-if="selectedPlaylist"
    class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
  >
    <div
      class="bg-spotify-light-gray rounded-2xl w-11/12 max-w-3xl p-6 relative shadow-xl"
    >
      <!-- Close button -->
      <button
        @click="selectedPlaylist = null"
        class="absolute top-3 right-3 text-gray-400 hover:text-white text-xl"
      >
        ✕
      </button>

      <!-- Playlist cover + info -->
      <div class="flex items-center gap-6 mb-6">
        <div class="w-32 h-32 bg-gray-700 rounded-lg flex items-center justify-center">
          <img
            v-if="selectedPlaylist.cover"
            :src="selectedPlaylist.cover"
            alt="cover"
            class="w-full h-full object-cover rounded-lg"
          />
          <svg
            v-else
            class="w-16 h-16 text-gray-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
            />
          </svg>
        </div>
        <div>
          <p class="text-sm uppercase text-gray-400">Playlist</p>
          <h2 class="text-3xl font-bold text-white">{{ selectedPlaylist.name }}</h2>
          <p class="text-gray-300">{{ selectedPlaylist.songs?.length || 0 }} bài hát</p>
        </div>
      </div>

      <!-- Play all -->
      <button
        v-if="selectedPlaylist.songs?.length"
        @click="playAll"
        class="mb-6 px-6 py-2 bg-spotify-green text-black font-semibold rounded-full hover:scale-105 transition-transform"
      >
        ▶ Play All
      </button>

      <!-- Scrollable Song list -->
      <div
        v-if="selectedPlaylist.songs?.length"
        class="overflow-y-auto max-h-[50vh] pr-2"
      >
        <ul>
          <li
            v-for="(song, index) in selectedPlaylist.songs"
            :key="song._id || index"
            class="flex items-center justify-between py-2 border-b border-gray-700 hover:bg-gray-800 transition-colors"
          >
            <div class="flex-1 cursor-pointer" @click="playSongFromPlaylist(song, index)">
              <h3 class="text-white font-medium truncate">{{ song.title }}</h3>
              <p class="text-spotify-text-gray text-sm truncate">
                {{ song.artist }} <span v-if="song.album">• {{ song.album }}</span>
              </p>
            </div>
          </li>
        </ul>
      </div>

      <p v-else class="text-gray-400">Playlist này chưa có bài hát nào.</p>
    </div>
  </div>

  <div class="min-h-screen bg-gradient-to-b from-spotify-light-gray to-spotify-black">
    <!-- Hero Section -->
    <div
      class="bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 px-6 py-12 mb-8"
    >
      <div class="max-w-4xl">
        <h1 class="text-5xl font-bold text-white mb-4">
          Chào mừng bạn đến với thế giới âm nhạc
        </h1>
        <p class="text-xl text-gray-200">Khám phá những bài hát tuyệt vời của bạn</p>
      </div>
    </div>

    <div class="px-6 pb-24">
      <!-- Quick Access -->
      <div class="mb-8">
        <h2 class="text-2xl font-bold text-white mb-4">Phát gần đây</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="(item, index) in quickAccessItems"
            :key="index"
            @click="openPlaylist(item)"
            class="bg-spotify-light-gray hover:bg-opacity-80 rounded-lg flex items-center gap-4 p-2 cursor-pointer group transition-all duration-200 hover:bg-gray-700"
          >
            <div
              class="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded flex items-center justify-center"
            >
              <svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
                />
              </svg>
            </div>
            <div class="flex-1">
              <h3 class="text-white font-medium">{{ item.name }}</h3>
              <p class="text-spotify-text-gray text-sm">{{ item.type }}</p>
            </div>
            <button
              class="w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 transform"
            >
              <svg
                class="w-5 h-5 text-black ml-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M8 5v10l8-5-8-5z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Recently Played -->
      <div class="mb-8">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-2xl font-bold text-white">Phát gần đây</h2>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div
            v-for="(song, index) in recentlyPlayed"
            :key="song._id"
            @click="playSong(song, index)"
            class="bg-spotify-light-gray hover:bg-gray-700 rounded-lg p-4 cursor-pointer group transition-all duration-200"
          >
            <div class="relative mb-4">
              <img
                v-if="song.cover"
                :src="song.cover"
                :alt="song.title"
                class="w-full h-full object-cover rounded-lg"
              />
              <svg
                v-else
                class="w-12 h-12 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
                />
              </svg>
              <button
                class="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
              >
                <svg
                  class="w-5 h-5 text-black ml-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M8 5v10l8-5-8-5z" />
                </svg>
              </button>
            </div>
            <h3 class="text-white font-medium mb-1 truncate">{{ song.title }}</h3>
            <p class="text-spotify-text-gray text-sm truncate">{{ song.artist }}</p>
          </div>
        </div>
      </div>

      <!-- All Songs -->
      <div class="mb-8">
        <h2 class="text-2xl font-bold text-white mb-4">Tất cả bài hát</h2>
        <ul>
          <li
            v-for="(song, index) in visibleSongs"
            :key="song._id"
            class="flex items-center justify-between py-2 border-b border-gray-700 hover:bg-gray-800 transition-colors duration-200"
          >
            <div class="flex items-center gap-4 flex-1">
              <!-- Play button -->
              <button
                @click.stop="playSong(song, index)"
                class="w-8 h-8 bg-spotify-green rounded-full flex items-center justify-center hover:scale-110 transform transition-transform"
                aria-label="Phát bài hát"
              >
                <svg
                  class="w-4 h-4 text-black ml-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M8 5v10l8-5-8-5z" />
                </svg>
              </button>

              <!-- Song info -->
              <div
                class="flex-1 min-w-0 cursor-pointer"
                @click.stop="playSong(song, index)"
              >
                <h3 class="text-white font-medium truncate">{{ song.title }}</h3>
                <p class="text-spotify-text-gray text-sm truncate">{{ song.artist }}</p>
              </div>
            </div>

            <!-- Options -->
            <div class="flex items-center gap-3 ml-4">
              <button
                @click.stop="toggleFavorite(song)"
                class="text-pink-400 hover:text-pink-600 transition-colors"
                :aria-label="isFavorite(song._id) ? 'Bỏ thích' : 'Thêm vào yêu thích'"
              >
                <span v-if="isFavorite(song._id)">💖</span>
                <span v-else>🤍</span>
              </button>
              <button
                @click.stop="addToPlaylist(song)"
                class="text-blue-400 hover:text-blue-600 transition-colors"
                aria-label="Thêm vào playlist"
              >
                ➕ Playlist
              </button>
            </div>
          </li>
        </ul>
      </div>
      <div class="text-center mt-4">
        <button @click="toggleShowAllSongs" class="text-green-500 hover:underline">
          {{ showAllSongs ? "Thu gọn" : "Xem thêm" }}
        </button>
      </div>

      <!-- Favorites Section -->
      <div class="mb-8">
        <h2 class="text-2xl font-bold text-white mb-4">Bài hát yêu thích</h2>
        <ul>
          <li
            v-for="song in favoriteSongs"
            :key="song._id"
            class="flex items-center justify-between py-2 border-b border-gray-700"
          >
            <div class="flex items-center gap-4">
              <span class="text-white cursor-pointer" @click="playSong(song)">
                {{ song.title }} - {{ song.artist }}
              </span>
            </div>
            <button
              @click="toggleFavorite(song)"
              class="text-red-400 hover:text-red-600"
              aria-label="Bỏ thích"
            >
              💔 Bỏ thích
            </button>
          </li>
        </ul>
      </div>

      <!-- Playlists Section -->
      <div class="mb-8">
        <h2 class="text-2xl font-bold text-white mb-4">Playlists của tôi</h2>
        <div v-for="playlist in playlists" :key="playlist._id" class="mb-6">
          <ul>
            <li v-for="song in playlist.songs" :key="song._id"></li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { usePlayerStore } from "../stores/player";
import { useRouter } from "vue-router";
// Toast notifications for user feedback
import { toast } from "vue3-toastify";
import "vue3-toastify/dist/index.css";

const playerStore = usePlayerStore();
const router = useRouter();
// ========== API CONFIG ==========
const token = ref(localStorage.getItem("token"));
// 🔹 authApi cho /api/auth (login, me, favorites, playlists)
const authApi = axios.create({
  baseURL: "http://localhost:5000/api/auth",
  headers: { Authorization: `Bearer ${token}` },
});

// 🔹 api cho /api (songs)
const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: { Authorization: `Bearer ${token}` },
});

// ==================== SONGS ====================
const uploadedSongs = ref([]);
const sampleSongs = ref([
  {
    _id: 1,
    title: "Blinding Lights",
    artist: "The Weeknd",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover:
      "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=300",
  },
  {
    _id: 2,
    title: "Save Your Tears",
    artist: "The Weeknd",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover:
      "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=300",
  },
  {
    _id: 3,
    title: "Levitating",
    artist: "Dua Lipa",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover:
      "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=300",
  },
  {
    _id: 4,
    title: "Stay",
    artist: "The Kid LAROI, Justin Bieber",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    cover:
      "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=300",
  },
  {
    _id: 5,
    title: "Good 4 U",
    artist: "Olivia Rodrigo",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    cover:
      "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=300",
  },
]);
const allSongs = computed(() => [...sampleSongs.value, ...uploadedSongs.value]);
const recentlyPlayed = computed(() => allSongs.value.slice(0, 5));

// ==================== USER DATA ====================
const favorites = ref([]);
const playlists = ref([]);
const favoriteSongs = ref([]);

// ==================== QUICK ACCESS PLAYLISTS ====================
const quickAccessItems = ref([
  {
    name: "My Playlist",
    type: "Playlist",
    songs: computed(() => (playlists.value.length > 0 ? playlists.value[0].songs : [])),
  },
  {
    name: "Top Hits",
    type: "Playlist",
    songs: computed(() => allSongs.value.slice(0, 5)), // Top 5 bài hát
  },
  {
    name: "Bài hát yêu thích",
    type: "Playlist",
    songs: computed(() => favoriteSongs.value),
    requiresAuth: true, // Yêu cầu đăng nhập
  },
  {
    name: "Chill Vibes",
    type: "Playlist",
    songs: computed(() =>
      allSongs.value.filter((song) =>
        ["Blinding Lights", "Save Your Tears", "Stay"].includes(song.title)
      )
    ),
  },
  {
    name: "US - UK Hits",
    type: "Playlist",
    songs: computed(() =>
      allSongs.value.filter((song) => {
        const artist = (song.artist || "").toLowerCase();
        const title = (song.title || "").toLowerCase();
        const album = (song.album || "").toLowerCase();

        // Điều kiện loại trừ: Nếu có các từ chỉ nghệ sĩ Việt Nam
        const vietnameseArtists = /(son tung|sơn tùng|min|eric|binz|den|đen|justatee|karik|mr\.?siro|tlinh|suboi|jack|j97|phuong ly|hoa minzy|minh hung|dam vinh hung)/i;
        if (vietnameseArtists.test(artist)) return false;

        // Điều kiện loại trừ: Từ khóa tiếng Việt trong title
        const vietnameseKeywords = /(việt|viet|vpop|nhạc trẻ|bolero|remix|version|việt nam|viet nam)/i;
        if (vietnameseKeywords.test(title) || vietnameseKeywords.test(album))
          return false;

        // Điều kiện chính: Không có ký tự tiếng Việt
        const vietnameseChars = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
        const text = artist + title + album;
        return !vietnameseChars.test(text);
      })
    ),
  },
  {
    name: "Dạo 1 vòng Vpop",
    type: "Playlist",
    songs: computed(() =>
      allSongs.value.filter((song) => {
        const vietnameseRegex = /[À-ỹà-ỹ]/;

        const artist = song.artist || "";
        const title = song.title || "";
        const album = song.album || "";

        // 🔹 chỉ cần 1 trường chứa ký tự tiếng Việt => coi là Vpop
        return (
          vietnameseRegex.test(artist) ||
          vietnameseRegex.test(title) ||
          vietnameseRegex.test(album)
        );
      })
    ),
  },
]);

const selectedPlaylist = ref(null);

const openPlaylist = (playlist) => {
  selectedPlaylist.value = playlist;
};

const playAll = () => {
  const songs =
    typeof selectedPlaylist.value?.songs === "function"
      ? selectedPlaylist.value.songs()
      : selectedPlaylist.value?.songs;

  if (songs?.length) {
    playerStore.loadPlaylist(songs);
    playerStore.playSong(songs[0], 0);
  }
};

const playSongFromPlaylist = (song, index) => {
  const songs =
    typeof selectedPlaylist.value?.songs === "function"
      ? selectedPlaylist.value.songs()
      : selectedPlaylist.value?.songs;

  if (songs?.length) {
    playerStore.loadPlaylist(songs);
    playerStore.playSong(song, index);
  }
};
// ==================== TOGGLE ALL SONGS ====================
const showAllSongs = ref(false);

const visibleSongs = computed(
  () => (showAllSongs.value ? allSongs.value : allSongs.value.slice(0, 5)) // mặc định 5 bài
);

const toggleShowAllSongs = () => {
  showAllSongs.value = !showAllSongs.value;
};

const loadUserData = async () => {
  if (!token.value) {
    console.log("No token found, user is guest");
    favorites.value = [];
    playlists.value = [];
    favoriteSongs.value = [];
    return;
  }

  try {
    console.log("Loading user data...");

    // Đảm bảo headers được cập nhật
    authApi.defaults.headers.Authorization = `Bearer ${token.value}`;
    api.defaults.headers.Authorization = `Bearer ${token.value}`;

    const res = await authApi.get("/me");
    console.log("User data:", res.data);

    favorites.value = res.data.favorites || [];
    playlists.value = res.data.playlists || [];
    favoriteSongs.value = favorites.value;

    console.log("✅ User data loaded successfully");
  } catch (err) {
    console.error("Load user data error:", err);

    if (err.response?.status === 401) {
      // Token hết hạn hoặc không hợp lệ
      localStorage.removeItem("token");
      token.value = null;
      authApi.defaults.headers.Authorization = null;
      api.defaults.headers.Authorization = null;
      toast.error("Phiên đăng nhập hết hạn, vui lòng đăng nhập lại");
    } else {
      toast.error("Lỗi khi tải thông tin người dùng");
    }
  }
};
// ==================== LOGOUT ====================
const logout = () => {
  localStorage.removeItem("token");
  token.value = null;
  authApi.defaults.headers.Authorization = null;
  api.defaults.headers.Authorization = null;

  favorites.value = [];
  playlists.value = [];
  favoriteSongs.value = [];

  toast.success("Đã đăng xuất");
  router.push("/");
};
onMounted(async () => {
  // Xử lý OAuth redirect TRƯỚC
  handleOAuthRedirect();

  try {
    console.log("Fetching songs...");
    const res = await api.get("/songs");
    console.log("Songs response:", res.data);
    uploadedSongs.value = res.data.map((song) => ({
      ...song,
      url: song.url?.startsWith("http") ? song.url : `http://localhost:5000${song.url}`,
      cover: song.cover?.startsWith("http")
        ? song.cover
        : song.cover
        ? `http://localhost:5000${song.cover}`
        : null,
    }));
  } catch (err) {
    console.error("Load songs error:", err);
    toast.error("Lỗi khi tải danh sách bài hát");
  }

  // Load user data SAU KHI đã xử lý OAuth
  await loadUserData();
});

// ==================== PLAYER ====================
const playSong = (song, index) => {
  console.log("Playing song:", song.title, "URL:", song.url); // ✅ debug URL
  playerStore.loadPlaylist(allSongs.value);
  playerStore.playSong(song, index);
};

// ==================== FAVORITES ====================
const isFavorite = (songId) => favorites.value.some((s) => s._id === songId);

const toggleFavorite = async (song) => {
  if (!token) {
    toast.error("Vui lòng đăng nhập để thêm/bỏ yêu thích");
    return;
  }
  try {
    console.log(`Toggling favorite for song: ${song._id}`);
    if (isFavorite(song._id)) {
      await authApi.delete(`/favorites/${song._id}`); // ✅ dùng authApi
      console.log(`Removed favorite: ${song._id}`);
      toast.success("Đã bỏ bài hát khỏi yêu thích");
    } else {
      await authApi.post(`/favorites/${song._id}`); // ✅ dùng authApi
      console.log(`Added favorite: ${song._id}`);
      toast.success("Đã thêm bài hát vào yêu thích");
    }
    await loadUserData(); // 🔥 load lại từ server
  } catch (err) {
    console.error("Toggle favorite error:", err);
    toast.error(err.response?.data?.message || "Lỗi khi cập nhật bài hát yêu thích");
  }
};

const addToPlaylist = async (song) => {
  try {
    if (playlists.value.length === 0) {
      const res = await axios.post(
        "http://localhost:5000/api/playlists",
        { name: "My Playlist" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      playlists.value = res.data.playlists || [res.data.playlist];
    }

    const playlistId = playlists.value[0]._id;

    await axios.post(
      `http://localhost:5000/api/playlists/${playlistId}/songs`,
      { songId: song._id },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    toast.success(`Đã thêm "${song.title}" vào playlist`);
    await loadUserData(); // Cập nhật lại dữ liệu
  } catch (err) {
    console.error("Add to playlist error:", err);
    toast.error("Lỗi khi thêm vào playlist");
  }
};

// ==================== AUDIO ERROR HANDLING ====================
const handleAudioError = (event, song) => {
  console.error(`Audio error for song: ${song.title}, URL: ${song.url}`, event);
  toast.error(`Không thể phát bài hát: ${song.title}`);
};

// ==================== QUICK ACCESS PLAYBACK ====================
const playQuickAccessItem = (item) => {
  console.log("Playing quick access item:", item.name);

  if (item.songs && item.songs.length > 0) {
    playerStore.loadPlaylist(item.songs);
    playerStore.playSong(item.songs[0], 0);
    toast.success(`Đang phát playlist "${item.name}"`);
  } else {
    toast.info(`Playlist "${item.name}" chưa có bài hát nào`);
  }
};
// ==================== OAuth TOKEN HANDLING ====================
const handleOAuthRedirect = () => {
  console.log("🔍 Checking OAuth redirect...");

  const urlParams = new URLSearchParams(window.location.search);
  const oauthToken = urlParams.get("token");
  const error = urlParams.get("error");

  console.log("Token from URL:", oauthToken);
  console.log("Error from URL:", error);

  if (oauthToken) {
    console.log("✅ OAuth token found, processing login...");

    // Lưu token vào localStorage và reactive variable
    localStorage.setItem("token", oauthToken);
    token.value = oauthToken;

    // Cập nhật headers API
    authApi.defaults.headers.Authorization = `Bearer ${oauthToken}`;
    api.defaults.headers.Authorization = `Bearer ${oauthToken}`;

    // Load lại user data
    loadUserData();

    // Xóa token khỏi URL (làm sạch address bar)
    const newUrl = window.location.origin + window.location.pathname;
    window.history.replaceState({}, document.title, newUrl);

    toast.success("Đăng nhập thành công!");
  } else if (error) {
    console.error("❌ OAuth error:", error);
    toast.error("Đăng nhập thất bại: " + error);

    // Xóa error khỏi URL
    const newUrl = window.location.origin + window.location.pathname;
    window.history.replaceState({}, document.title, newUrl);
  }
};
</script>
