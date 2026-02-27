import { defineStore } from 'pinia';
import axios from 'axios';

// 🔧 Hàm tiện ích để lấy URL của bài hát
const resolveSongUrl = (song) => {
  if (!song) return null;

  if (song.url) {
    return song.url.startsWith('http')
      ? song.url
      : `http://localhost:5000${song.url}`;
  }

  if (song.filePath) {
    return `http://localhost:5000/uploads/${song.filePath}`;
  }

  return null;
};

export const usePlayerStore = defineStore('player', {
  state: () => ({
    currentSong: null,
    isPlaying: false,
    volume: 0.7,
    currentTime: 0,
    duration: 0,
    playlist: [],
    currentIndex: 0,
    repeatMode: 'off', // 'off', 'all', 'one'
    audioElement: null,
    error: null,
  }),

  getters: {
    hasNextSong: (state) => state.currentIndex < state.playlist.length - 1,
    hasPreviousSong: (state) => state.currentIndex > 0,
    currentProgress: (state) =>
      state.duration > 0 ? (state.currentTime / state.duration) * 100 : 0,
  },

  actions: {
    setAudioElement(element) {
      this.audioElement = element;
      if (this.audioElement) {
        this.audioElement.addEventListener('timeupdate', () => {
          this.currentTime = this.audioElement.currentTime;
        });
        this.audioElement.addEventListener('durationchange', () => {
          this.duration = this.audioElement.duration;
        });
        this.audioElement.addEventListener('ended', () => {
          if (this.repeatMode === 'one') {
            this.audioElement.currentTime = 0;
            this.play();
          } else {
            this.nextSong(true); // luôn random khi hết bài
          }
        });
      }
    },

    async loadPlaylistFromAPI() {
      try {
        this.error = null;
        const response = await axios.get('/api/songs');
        this.playlist = response.data.map((song) => ({
          _id: song._id,
          title: song.title,
          artist: song.artist,
          album: song.album || 'Single',
          duration: song.duration || 0,
          url: resolveSongUrl(song),
          cover: song.cover
            ? (song.cover.startsWith('http') ? song.cover : `http://localhost:5000${song.cover}`)
            : song.coverImage
            ? `http://localhost:5000/uploads/${song.coverImage}`
            : null,
          uploadedBy: song.uploadedBy?._id,
        }));
      } catch (error) {
        this.error =
          error.response?.data?.message || 'Không thể tải danh sách bài hát';
        console.error('Failed to load playlist:', error);
      }
    },

    loadPlaylist(songs) {
      this.playlist = songs.map((song) => ({
        ...song,
        url: resolveSongUrl(song),
        cover: song.cover
          ? (song.cover.startsWith('http') ? song.cover : `http://localhost:5000${song.cover}`)
          : song.coverImage
          ? `http://localhost:5000/uploads/${song.coverImage}`
          : null,
      }));
      this.currentIndex = 0;
      this.currentSong = this.playlist[0] || null;
    },

    playSong(song, index = null) {
  if (!song) {
    console.error("❌ playSong: Song is null or undefined");
    return;
  }

  if (index !== null) {
    this.currentIndex = index;
  }
  this.currentSong = song;

  const src = resolveSongUrl(song);

  if (!src) {
    console.error("❌ Không tìm thấy URL của bài hát:", song);
    this.error = "Không tìm thấy URL của bài hát";
    return;
  }

  if (this.audioElement) {
    this.audioElement.pause();
    this.audioElement.removeAttribute('src');
    this.audioElement.load();

    this.audioElement.src = src;
    this.audioElement.load();

    // Chỉ play khi audio đã load xong metadata
    const playWhenReady = () => {
      this.audioElement.play()
        .then(() => {
          this.isPlaying = true;
        })
        .catch((error) => {
          this.error = 'Không thể phát bài hát';
          console.error('Playback error:', error, 'URL:', src);
        });
      this.audioElement.removeEventListener('loadedmetadata', playWhenReady);
      this.audioElement.removeEventListener('canplay', playWhenReady);
    };

    this.audioElement.addEventListener('loadedmetadata', playWhenReady);
    this.audioElement.addEventListener('canplay', playWhenReady);
  }
},

    togglePlay() {
      if (!this.audioElement || !this.currentSong) return;
      if (this.isPlaying) {
        this.audioElement.pause();
        this.isPlaying = false;
      } else {
        this.audioElement
          .play()
          .then(() => {
            this.isPlaying = true;
          })
          .catch((error) => {
            this.error = 'Không thể phát bài hát';
            console.error(
              'Playback error:',
              error,
              'URL:',
              this.currentSong?.url
            );
          });
      }
    },

    pause() {
      if (this.audioElement) {
        this.audioElement.pause();
        this.isPlaying = false;
      }
    },

    play() {
      if (this.audioElement && this.currentSong) {
        this.audioElement
          .play()
          .then(() => {
            this.isPlaying = true;
          })
          .catch((error) => {
            this.error = 'Không thể phát bài hát';
            console.error(
              'Playback error:',
              error,
              'URL:',
              this.currentSong?.url
            );
          });
      }
    },

    nextSong(forceShuffle = false) {
      if (!this.playlist.length) return;

      // 🔥 luôn random khi hết bài hoặc forceShuffle = true
      let nextIndex;
      do {
        nextIndex = Math.floor(Math.random() * this.playlist.length);
      } while (nextIndex === this.currentIndex && this.playlist.length > 1);

      this.currentIndex = nextIndex;
      this.currentSong = this.playlist[this.currentIndex];
      this.playSong(this.currentSong, this.currentIndex);
    },

    previousSong() {
      if (!this.playlist.length) return;
      if (this.currentTime > 3) {
        this.currentTime = 0;
        if (this.audioElement) {
          this.audioElement.currentTime = 0;
          this.play();
        }
      } else {
        let prevIndex;
        do {
          prevIndex = Math.floor(Math.random() * this.playlist.length);
        } while (prevIndex === this.currentIndex && this.playlist.length > 1);

        this.currentIndex = prevIndex;
        this.currentSong = this.playlist[this.currentIndex];
        this.playSong(this.currentSong, this.currentIndex);
      }
    },

    setVolume(volume) {
      this.volume = Math.max(0, Math.min(1, volume));
      if (this.audioElement) {
        this.audioElement.volume = this.volume;
      }
    },

    setCurrentTime(time) {
      this.currentTime = time;
      if (this.audioElement) {
        this.audioElement.currentTime = time;
      }
    },

    setDuration(duration) {
      this.duration = duration;
    },

    toggleRepeat() {
      const modes = ['off', 'all', 'one'];
      const currentModeIndex = modes.indexOf(this.repeatMode);
      this.repeatMode = modes[(currentModeIndex + 1) % modes.length];
    },

    seekTo(percentage) {
      const time = (percentage / 100) * this.duration;
      this.currentTime = time;
      if (this.audioElement) {
        this.audioElement.currentTime = time;
      }
    },
  },
});
