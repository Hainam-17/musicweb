<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] px-4 pt-24 pb-28 overflow-y-auto"
    @click="$emit('close')"
  >
    <div class="bg-spotify-dark-gray rounded-lg p-6 w-full max-w-md mx-4" @click.stop>
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-bold text-white">Thêm bài hát mới</h2>
        <button @click="$emit('close')" class="text-spotify-text-gray hover:text-white">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clip-rule="evenodd"
            />
          </svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- File Upload -->
        <div>
          <label class="block text-sm font-medium text-spotify-text-gray mb-2">
            File âm thanh
          </label>
          <div
            class="border-2 border-dashed border-spotify-light-gray rounded-lg p-6 text-center"
            :class="{ 'border-spotify-green': dragOver }"
            @drop="handleDrop"
            @dragover.prevent="dragOver = true"
            @dragleave="dragOver = false"
          >
            <input
              ref="fileInput"
              type="file"
              accept="audio/*,video/mp4"
              @change="handleFileSelect"
              class="hidden"
            />

            <div v-if="!selectedFile">
              <svg
                class="w-12 h-12 mx-auto text-spotify-text-gray mb-4"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="text-spotify-text-gray mb-2">Kéo thả file âm thanh vào đây</p>
              <button
                type="button"
                @click="$refs.fileInput.click()"
                class="text-spotify-green hover:text-spotify-green-hover underline"
              >
                hoặc chọn file
              </button>
            </div>
            <div v-else class="text-left">
              <div class="flex items-center gap-3">
                <svg
                  class="w-8 h-8 text-spotify-green"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
                  />
                </svg>
                <div>
                  <p class="text-white font-medium">{{ selectedFile.name }}</p>
                  <p class="text-spotify-text-gray text-sm">
                    {{ formatFileSize(selectedFile.size) }}
                  </p>
                </div>
                <button
                  type="button"
                  @click="removeFile"
                  class="text-spotify-text-gray hover:text-white ml-auto"
                >
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fill-rule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Cover Image Upload -->
        <div>
          <label class="block text-sm font-medium text-spotify-text-gray mb-2">
            Ảnh bìa album (tùy chọn)
          </label>
          <div
            class="border-2 border-dashed border-spotify-light-gray rounded-lg p-4 text-center"
            :class="{ 'border-spotify-green': coverDragOver }"
            @drop="handleCoverDrop"
            @dragover.prevent="coverDragOver = true"
            @dragleave="coverDragOver = false"
          >
            <input
              ref="coverInput"
              type="file"
              accept="image/*"
              @change="handleCoverSelect"
              class="hidden"
            />
            <div v-if="!selectedCover">
              <svg
                class="w-8 h-8 mx-auto text-spotify-text-gray mb-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="text-spotify-text-gray text-sm mb-1">Kéo thả ảnh vào đây</p>
              <button
                type="button"
                @click="$refs.coverInput.click()"
                class="text-spotify-green hover:text-spotify-green-hover underline text-sm"
              >
                hoặc chọn ảnh
              </button>
            </div>
            <div v-else class="flex items-center gap-3">
              <img
                :src="coverPreview"
                alt="Cover preview"
                class="w-12 h-12 object-cover rounded"
              />
              <div class="flex-1 text-left">
                <p class="text-white text-sm font-medium">{{ selectedCover.name }}</p>
                <p class="text-spotify-text-gray text-xs">
                  {{ formatFileSize(selectedCover.size) }}
                </p>
              </div>
              <button
                type="button"
                @click="removeCover"
                class="text-spotify-text-gray hover:text-white"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Song Title -->
        <div>
          <label
            for="title"
            class="block text-sm font-medium text-spotify-text-gray mb-2"
          >
            Tên bài hát
          </label>
          <input
            id="title"
            v-model="songData.title"
            type="text"
            class="w-full bg-spotify-light-gray text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-spotify-green"
            placeholder="Nhập tên bài hát"
            required
          />
        </div>

        <!-- Artist -->
        <div>
          <label
            for="artist"
            class="block text-sm font-medium text-spotify-text-gray mb-2"
          >
            Nghệ sĩ
          </label>
          <input
            id="artist"
            v-model="songData.artist"
            type="text"
            class="w-full bg-spotify-light-gray text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-spotify-green"
            placeholder="Nhập tên nghệ sĩ"
            required
          />
        </div>

        <!-- Album (Optional) -->
        <div>
          <label
            for="album"
            class="block text-sm font-medium text-spotify-text-gray mb-2"
          >
            Album (tùy chọn)
          </label>
          <input
            id="album"
            v-model="songData.album"
            type="text"
            class="w-full bg-spotify-light-gray text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-spotify-green"
            placeholder="Nhập tên album"
          />
        </div>

        <!-- Submit Button -->
        <div class="flex justify-end gap-4 mt-6">
          <button type="button" @click="$emit('close')" class="btn-secondary">Hủy</button>
          <button
            type="submit"
            :disabled="!selectedFile || !songData.title || !songData.artist || uploading"
            class="btn-primary"
            :class="{
              'opacity-50 cursor-not-allowed':
                !selectedFile || !songData.title || !songData.artist || uploading,
            }"
          >
            {{ uploading ? "Đang tải..." : "Thêm bài hát" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";
import { useAuthStore } from "../stores/auth";

const authStore = useAuthStore();
const emit = defineEmits(["close", "upload-success"]);

const selectedFile = ref(null);
const selectedCover = ref(null);
const dragOver = ref(false);
const coverDragOver = ref(false);
const coverPreview = ref(null);
const uploading = ref(false);
const songData = ref({
  title: "",
  artist: "",
  album: "",
});
const errorMessage = ref("");

const handleFileSelect = (event) => {
  const file = event.target.files[0];
  if (file && (file.type.startsWith("audio/") || file.type === "video/mp4")) {
    selectedFile.value = file;
    if (!songData.value.title) {
      const filename = file.name.replace(/\.[^/.]+$/, "");
      songData.value.title = filename;
    }
  }
};

const handleCoverSelect = (event) => {
  const file = event.target.files[0];
  if (file && file.type.startsWith("image/")) {
    selectedCover.value = file;
    coverPreview.value = URL.createObjectURL(file);
  }
};

const handleDrop = (event) => {
  event.preventDefault();
  dragOver.value = false;
  const file = event.dataTransfer.files[0];
  if (file && (file.type.startsWith("audio/") || file.type === "video/mp4")) {
    selectedFile.value = file;
    if (!songData.value.title) {
      const filename = file.name.replace(/\.[^/.]+$/, "");
      songData.value.title = filename;
    }
  }
};

const handleCoverDrop = (event) => {
  event.preventDefault();
  coverDragOver.value = false;
  const file = event.dataTransfer.files[0];
  if (file && file.type.startsWith("image/")) {
    selectedCover.value = file;
    coverPreview.value = URL.createObjectURL(file);
  }
};

const removeFile = () => {
  selectedFile.value = null;
};

const removeCover = () => {
  selectedCover.value = null;
  coverPreview.value = null;
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const handleSubmit = async () => {
  if (!selectedFile.value || !songData.value.title || !songData.value.artist) {
    errorMessage.value = "Vui lòng điền đầy đủ thông tin và chọn file âm thanh";
    return;
  }

  uploading.value = true;
  errorMessage.value = "";

  const formData = new FormData();
  formData.append("title", songData.value.title);
  formData.append("artist", songData.value.artist);
  formData.append("album", songData.value.album || "Single");
  formData.append("file", selectedFile.value);
  if (selectedCover.value) {
    formData.append("coverImage", selectedCover.value);
  }

  try {
    // Load metadata để lấy duration
    const mediaElement = document.createElement("video");
    mediaElement.src = URL.createObjectURL(selectedFile.value);

    await new Promise((resolve, reject) => {
      mediaElement.addEventListener("loadedmetadata", () => {
        formData.append("duration", mediaElement.duration);
        resolve();
      });
      mediaElement.addEventListener("error", () => {
        reject(new Error("Không thể tải metadata của file media"));
      });
    });

    // Lấy token từ store để gửi kèm Authorization
    const token = authStore.token;
    const response = await axios.post("/api/songs/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    });

    // Sử dụng đường dẫn trả về trực tiếp từ server (đã chứa "uploads/")
    const newSong = {
      _id: response.data._id,
      title: response.data.title,
      artist: response.data.artist,
      album: response.data.album || "Single",
      duration: response.data.duration,
      url: `/${response.data.filePath}`, // tránh double uploads/
      cover: response.data.coverImage ? `/${response.data.coverImage}` : null,
      uploadedBy: response.data.uploadedBy?._id,
    };

    emit("upload-success", newSong);
    songData.value = { title: "", artist: "", album: "" };
    selectedFile.value = null;
    selectedCover.value = null;
    coverPreview.value = null;
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || "Có lỗi xảy ra khi tải file. Vui lòng thử lại.";
    console.error("Upload error:", error);
  } finally {
    uploading.value = false;
  }
};
</script>
