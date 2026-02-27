<template>
  <div
    class="min-h-screen bg-gradient-to-b from-spotify-light-gray to-spotify-black px-6 py-8 pb-24"
  >
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-white mb-2">Playlist của bạn</h1>
        <p class="text-spotify-text-gray">Tạo và quản lý các playlist yêu thích</p>
      </div>

      <!-- Create Playlist Button -->
      <div class="mb-8">
        <button
          @click="showCreateForm = true"
          class="btn-primary flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
              clip-rule="evenodd"
            />
          </svg>
          Tạo Playlist
        </button>
      </div>

      <!-- Playlists Grid -->
      <div
        v-if="playlists.length > 0"
        class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mb-8"
      >
        <div
          v-for="playlist in playlists"
          :key="playlist._id"
          class="bg-spotify-light-gray hover:bg-gray-700 rounded-lg p-4 cursor-pointer group transition-all duration-200"
          @click="selectPlaylist(playlist)"
        >
          <div class="relative mb-4">
            <div
              class="w-full aspect-square bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center"
            >
              <svg class="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
                />
              </svg>
            </div>
            <button
              class="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110 transform translate-y-2 group-hover:translate-y-0"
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
          <h3 class="text-white font-medium mb-1 truncate">{{ playlist.name }}</h3>
          <p class="text-spotify-text-gray text-sm">
            {{ playlist.songs.length }} bài hát
          </p>
          <p class="text-spotify-text-gray text-xs truncate">
            {{ playlist.description || "Playlist tạo bởi bạn" }}
          </p>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-16">
        <svg
          class="w-24 h-24 mx-auto text-spotify-text-gray mb-6"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
          />
        </svg>
        <h2 class="text-2xl font-bold text-white mb-2">Tạo playlist đầu tiên của bạn</h2>
        <p class="text-spotify-text-gray mb-6 max-w-md mx-auto">
          Thật dễ dàng! Chúng tôi sẽ giúp bạn
        </p>
        <button @click="showCreateForm = true" class="btn-primary">Tạo playlist</button>
      </div>

      <!-- Selected Playlist View -->
      <div v-if="selectedPlaylist" class="mt-8">
        <div class="flex items-center gap-6 mb-8">
          <div
            class="w-48 h-48 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center"
          >
            <svg class="w-24 h-24 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path
                d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
              />
            </svg>
          </div>
          <div>
            <p class="text-spotify-text-gray text-sm uppercase">Playlist</p>
            <h1 class="text-5xl font-bold text-white mb-4">
              {{ selectedPlaylist.name }}
            </h1>
            <p class="text-spotify-text-gray mb-2">
              {{ selectedPlaylist.description || "Playlist tạo bởi bạn" }}
            </p>
            <p class="text-spotify-text-gray text-sm">
              {{ selectedPlaylist.songs.length }} bài hát
            </p>
          </div>
        </div>

        <div class="flex items-center gap-4 mb-6">
          <button
            @click="playPlaylist"
            class="w-14 h-14 bg-spotify-green rounded-full flex items-center justify-center hover:scale-110 transition-transform"
          >
            <svg class="w-6 h-6 text-black ml-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8 5v10l8-5-8-5z" />
            </svg>
          </button>
          <button
            @click="deletePlaylist"
            class="text-spotify-text-gray hover:text-white transition-colors"
          >
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
        </div>

        <!-- Danh sách bài hát trong playlist -->
        <ul>
          <li
            v-for="(song, index) in selectedPlaylist.songs"
            :key="song._id"
            class="flex items-center justify-between py-3 px-4 border-b border-gray-700 hover:bg-gray-800 transition-colors duration-200 cursor-pointer group"
            @click="playSongFromPlaylist(song, index)"
          >
            <div class="flex items-center gap-4 flex-1">
              <!-- Play button -->
              <button
                @click.stop="playSongFromPlaylist(song, index)"
                class="w-8 h-8 bg-spotify-green rounded-full flex items-center justify-center hover:scale-110 transform transition-transform opacity-0 group-hover:opacity-100"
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
              <div class="flex-1 min-w-0">
                <h3 class="text-white font-medium truncate">{{ song.title }}</h3>
                <p class="text-spotify-text-gray text-sm truncate">{{ song.artist }}</p>
              </div>
            </div>

            <!-- Remove button -->
            <button
              @click.stop="removeSongFromPlaylist(selectedPlaylist._id, song._id)"
              class="text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity p-2"
              aria-label="Xóa bài hát"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                  clip-rule="evenodd"
                />
              </svg>
            </button>
          </li>
        </ul>
      </div>

      <!-- Create Playlist Modal -->
      <div
        v-if="showCreateForm"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        @click="showCreateForm = false"
      >
        <div class="bg-spotify-dark-gray rounded-lg p-6 w-full max-w-md mx-4" @click.stop>
          <h2 class="text-xl font-bold text-white mb-4">Tạo playlist mới</h2>
          <p v-if="errorMessage" class="text-red-400 text-sm mb-4">{{ errorMessage }}</p>
          <form @submit.prevent="createPlaylist" class="space-y-4">
            <div>
              <label
                for="playlistName"
                class="block text-sm font-medium text-spotify-text-gray mb-2"
              >
                Tên playlist
              </label>
              <input
                id="playlistName"
                v-model="newPlaylistName"
                type="text"
                class="w-full bg-spotify-light-gray text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-spotify-green"
                placeholder="Nhập tên playlist"
                required
              />
            </div>
            <div>
              <label
                for="playlistDescription"
                class="block text-sm font-medium text-spotify-text-gray mb-2"
              >
                Mô tả (tùy chọn)
              </label>
              <textarea
                id="playlistDescription"
                v-model="newPlaylistDescription"
                class="w-full bg-spotify-light-gray text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-spotify-green"
                placeholder="Thêm mô tả cho playlist..."
                rows="3"
              ></textarea>
            </div>
            <div class="flex justify-end gap-4">
              <button type="button" @click="showCreateForm = false" class="btn-secondary">
                Hủy
              </button>
              <button type="submit" class="btn-primary">Tạo</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { usePlayerStore } from "../stores/player";
import axios from "axios";

const playerStore = usePlayerStore();

const playlists = ref([]);
const selectedPlaylist = ref(null);
const showCreateForm = ref(false);
const newPlaylistName = ref("");
const newPlaylistDescription = ref("");
const errorMessage = ref("");

// API (dùng /api/playlists)
const token = localStorage.getItem("token");
const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: token ? { Authorization: `Bearer ${token}` } : {},
});

// LOAD PLAYLISTS (collection playlists)
const loadPlaylists = async () => {
  try {
    const res = await api.get("/playlists");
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
  } catch (error) {
    console.error("Load playlists error:", error);
    errorMessage.value = error.response?.data?.message || "Không thể tải playlist";
  }
};

// CREATE PLAYLIST
const createPlaylist = async () => {
  if (!newPlaylistName.value.trim()) return;
  try {
    errorMessage.value = "";
    const res = await api.post("/playlists", {
      name: newPlaylistName.value.trim(),
      description: newPlaylistDescription.value.trim() || "Playlist tạo bởi bạn",
    });
    // server trả { playlist }
    if (res.data?.playlist) {
      playlists.value.push({
        ...res.data.playlist,
        songs: res.data.playlist.songs || [],
      });
    }
    newPlaylistName.value = "";
    newPlaylistDescription.value = "";
    showCreateForm.value = false;
  } catch (error) {
    errorMessage.value = error.response?.data?.message || "Không thể tạo playlist";
  }
};

// DELETE PLAYLIST
const deletePlaylist = async () => {
  if (!selectedPlaylist.value) return;
  if (!confirm("Bạn có chắc chắn muốn xóa playlist này?")) return;
  try {
    errorMessage.value = "";
    await api.delete(`/playlists/${selectedPlaylist.value._id}`);
    playlists.value = playlists.value.filter((p) => p._id !== selectedPlaylist.value._id);
    selectedPlaylist.value = null;
  } catch (error) {
    errorMessage.value = error.response?.data?.message || "Không thể xóa playlist";
  }
};

// REMOVE SONG FROM PLAYLIST
const removeSongFromPlaylist = async (playlistId, songId) => {
  if (!confirm("Bạn có chắc chắn muốn xoá bài hát này khỏi playlist?")) return;
  try {
    const res = await api.delete(`/playlists/${playlistId}/songs/${songId}`);
    // server trả { message, playlist }
    selectedPlaylist.value = res.data.playlist;
    // cập nhật UI songs url
    selectedPlaylist.value.songs = (selectedPlaylist.value.songs || []).map((s) => ({
      ...s,
      url: s.filePath ? `http://localhost:5000/uploads/${s.filePath}` : s.url || null,
      cover: s.coverImage
        ? `http://localhost:5000/uploads/${s.coverImage}`
        : s.cover || null,
    }));
    await loadPlaylists();
  } catch (error) {
    errorMessage.value = error.response?.data?.message || "Không thể xoá bài hát";
  }
};

// PLAY SONG FROM PLAYLIST
const playSongFromPlaylist = (song, index) => {
  if (selectedPlaylist.value && selectedPlaylist.value.songs.length > 0) {
    playerStore.loadPlaylist(selectedPlaylist.value.songs);
    playerStore.playSong(song, index);
  }
};

// SELECT & PLAY
const selectPlaylist = (playlist) => {
  selectedPlaylist.value = playlist;
};

const playPlaylist = () => {
  if (selectedPlaylist.value && selectedPlaylist.value.songs.length > 0) {
    playerStore.loadPlaylist(selectedPlaylist.value.songs);
    playerStore.playSong(selectedPlaylist.value.songs[0], 0);
  }
};

onMounted(async () => {
  await loadPlaylists();
});
</script>
