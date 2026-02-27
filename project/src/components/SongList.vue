<template>
  <div class="bg-spotify-dark-gray rounded-lg p-6">
    <h2 class="text-2xl font-bold text-white mb-4">Danh sách nhạc</h2>

    <ul>
      <li
        v-for="(song, index) in songs"
        :key="song._id || index"
        class="flex items-center justify-between py-2 border-b border-gray-700"
      >
        <div class="flex items-center gap-4">
          <!-- Click để phát bài hát trong playlist -->
          <span class="text-white cursor-pointer" @click="playFromPlaylist(index)">
            {{ song.title }} - {{ song.artist }}
          </span>
          <audio :src="song.url" controls class="ml-2"></audio>
        </div>

        <div class="flex gap-3 relative">
          <!-- ❤️ Favorite -->
          <button
            @click.stop="toggleFavorite(song._id)"
            class="text-gray-300 hover:text-red-500"
          >
            <span v-if="authStore.user?.favorites?.includes(song._id)">❤️</span>
            <span v-else>🤍</span>
          </button>

          <!-- ➕ Playlist -->
          <div class="relative">
            <button
              @click.stop="togglePlaylistMenu(song)"
              class="text-gray-300 hover:text-green-400"
            >
              ➕ Playlist
            </button>

            <!-- Dropdown playlist -->
            <div
              v-if="selectedSong?._id === song._id"
              class="absolute right-0 mt-2 w-40 bg-spotify-light-gray rounded shadow-lg z-50"
            >
              <ul>
                <li
                  v-for="pl in authStore.user?.playlists || []"
                  :key="pl._id"
                  class="px-3 py-2 text-gray-200 hover:bg-gray-700 cursor-pointer"
                  @click="addSongToPlaylist(pl._id, song._id)"
                >
                  {{ pl.name }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useAuthStore } from "../stores/auth";
import { usePlayerStore } from "../stores/player"; // thêm để gọi player

defineProps({
  songs: {
    type: Array,
    default: () => [],
  },
});

const authStore = useAuthStore();
const playerStore = usePlayerStore();
const selectedSong = ref(null);

// Play 1 bài hát
const playSong = (song, index) => {
  // nếu backend chỉ lưu filename, cần prepend baseURL
  const fixedSong = {
    ...song,
    url: song.url?.startsWith("http") ? song.url : `http://localhost:5000/${song.url}`,
  };
  playerStore.playSong(fixedSong, index);
};

// Play từ playlist (toàn bộ danh sách)
const playFromPlaylist = (playlistSongs, index = 0) => {
  if (!playlistSongs || playlistSongs.length === 0) return;

  // fix lại URL cho toàn bộ bài
  const fixedSongs = playlistSongs.map((s) => ({
    ...s,
    url: s.url?.startsWith("http") ? s.url : `http://localhost:5000/${s.url}`,
  }));

  playerStore.setQueue(fixedSongs, index);
};

// ❤️ Toggle favorite
const toggleFavorite = async (songId) => {
  await authStore.toggleFavorite(songId);
};

// ➕ Mở menu chọn playlist
const togglePlaylistMenu = (song) => {
  selectedSong.value =
    selectedSong.value && selectedSong.value._id === song._id ? null : song;
};

// ➕ Thêm bài vào playlist
const addSongToPlaylist = async (playlistId, songId) => {
  await authStore.addToPlaylist(playlistId, songId);
  selectedSong.value = null;
};
</script>
