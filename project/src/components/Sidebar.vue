<template>
  <aside class="bg-spotify-black w-64 min-h-screen flex flex-col">
    <!-- Logo -->
    <div class="p-6">
      <router-link to="/" class="flex items-center gap-2">
        <div class="w-8 h-8 bg-spotify-green rounded flex items-center justify-center">
          <svg class="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"
            />
          </svg>
        </div>
        <span class="text-white font-bold text-xl">Sportifree</span>
      </router-link>
    </div>

    <!-- Main Navigation -->
    <nav class="flex-1 px-3">
      <ul class="space-y-2">
        <li>
          <router-link
            to="/"
            class="flex items-center gap-4 px-3 py-2 text-spotify-text-gray hover:text-white transition-colors rounded-md hover:bg-spotify-light-gray"
            :class="{ 'text-white bg-spotify-light-gray': $route.path === '/' }"
          >
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path
                d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"
              />
            </svg>
            <span class="font-medium">Trang chủ</span>
          </router-link>
        </li>
        <li>
          <router-link
            to="/playlists"
            class="flex items-center gap-4 px-3 py-2 text-spotify-text-gray hover:text-white transition-colors rounded-md hover:bg-spotify-light-gray"
            :class="{ 'text-white bg-spotify-light-gray': $route.path === '/playlists' }"
          >
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                clip-rule="evenodd"
              />
            </svg>
            <span class="font-medium">Playlist</span>
          </router-link>
        </li>
        <li>
          <button
            @click="showUpload = true"
            class="flex items-center gap-4 px-3 py-2 text-spotify-text-gray hover:text-white transition-colors rounded-md hover:bg-spotify-light-gray w-full text-left"
          >
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                clip-rule="evenodd"
              />
            </svg>
            <span class="font-medium">Thêm nhạc của bạn</span>
          </button>
        </li>
      </ul>

      <!-- Divider -->
      <hr class="my-4 border-spotify-light-gray" />

      <!-- Recently Played -->
      <div class="mb-4">
        <h3 class="text-spotify-text-gray text-sm font-medium mb-2 px-3">GẦN ĐÂY</h3>
        <ul class="space-y-1">
          <li v-for="(song, index) in recentSongs" :key="index">
            <button
              @click="playRecentSong(song)"
              class="flex items-center gap-3 px-3 py-2 text-spotify-text-gray hover:text-white transition-colors rounded-md hover:bg-spotify-light-gray w-full text-left"
            >
              <div
                class="w-10 h-10 bg-spotify-light-gray rounded flex items-center justify-center"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
                  />
                </svg>
              </div>
              <div class="text-left">
                <p class="text-sm font-medium truncate">{{ song.title }}</p>
                <p class="text-xs text-spotify-text-gray truncate">{{ song.artist }}</p>
              </div>
            </button>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Upload Modal -->
    <UploadSong
      v-if="showUpload"
      @close="showUpload = false"
      @upload-success="handleUploadSuccess"
    />
  </aside>
</template>

<script setup>
import { ref, computed } from "vue";
import { usePlayerStore } from "../stores/player";
import { useAuthStore } from "../stores/auth";
import UploadSong from "./UploadSong.vue";

const authStore = useAuthStore();
const playerStore = usePlayerStore();
const showUpload = ref(false);

const recentSongs = computed(() => {
  return playerStore.playlist.slice(0, 5);
});

const playRecentSong = (song) => {
  const index = playerStore.playlist.findIndex((s) => s._id === song._id);
  if (index !== -1) {
    playerStore.playSong(song, index);
  }
};

const handleUploadSuccess = (newSong) => {
  showUpload.value = false;
  playerStore.loadPlaylistFromAPI(); // Tải lại playlist từ API backend
};
</script>
