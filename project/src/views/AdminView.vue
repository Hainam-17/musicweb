<template>
  <div
    class="min-h-screen bg-gradient-to-b from-spotify-light-gray to-spotify-black px-6 py-8 pb-24"
  >
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-white mb-2">Dashboard Admin</h1>
        <p class="text-spotify-text-gray">Quản lý người dùng và bài hát</p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-spotify-dark-gray rounded-lg p-6">
          <div class="flex items-center Fitting justify-between">
            <div>
              <p class="text-spotify-text-gray text-sm">Tổng người dùng</p>
              <p class="text-3xl font-bold text-white">{{ totalUsers }}</p>
            </div>
            <div
              class="w-12 h-12 bg-blue-500 bg-opacity-20 rounded-lg flex items-center justify-center"
            >
              <svg class="w-6 h-6 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-spotify-dark-gray rounded-lg p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-spotify-text-gray text-sm">Tổng bài hát</p>
              <p class="text-3xl font-bold text-white">{{ totalSongs }}</p>
            </div>
            <div
              class="w-12 h-12 bg-green-500 bg-opacity-20 rounded-lg flex items-center justify-center"
            >
              <svg class="w-6 h-6 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-spotify-dark-gray rounded-lg p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-spotify-text-gray text-sm">Admin</p>
              <p class="text-3xl font-bold text-white">{{ totalAdmins }}</p>
            </div>
            <div
              class="w-12 h-12 bg-purple-500 bg-opacity-20 rounded-lg flex items-center justify-center"
            >
              <svg
                class="w-6 h-6 text-purple-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="mb-6">
        <div class="flex space-x-1 bg-spotify-light-gray rounded-lg p-1">
          <button
            @click="activeTab = 'users'"
            class="flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors"
            :class="
              activeTab === 'users'
                ? 'bg-spotify-green text-black'
                : 'text-spotify-text-gray hover:text-white'
            "
          >
            Quản lý người dùng
          </button>
          <button
            @click="activeTab = 'songs'"
            class="flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors"
            :class="
              activeTab === 'songs'
                ? 'bg-spotify-green text-black'
                : 'text-spotify-text-gray hover:text-white'
            "
          >
            Quản lý bài hát
          </button>
        </div>
      </div>

      <!-- Users Management -->
      <div v-if="activeTab === 'users'" class="bg-spotify-dark-gray rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-6">Danh sách người dùng</h2>
        <p v-if="errorMessage" class="text-red-400 text-sm mb-4">{{ errorMessage }}</p>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-spotify-light-gray">
                <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                  Tên
                </th>
                <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                  Email
                </th>
                <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                  Vai trò
                </th>
                <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                  Ngày tạo
                </th>
                <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                  Bài hát
                </th>
                <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="user in users"
                :key="user._id"
                class="border-b border-spotify-light-gray hover:bg-spotify-light-gray transition-colors"
              >
                <td class="py-3 px-4 text-white">{{ user.username }}</td>
                <td class="py-3 px-4 text-spotify-text-gray">{{ user.email }}</td>
                <td class="py-3 px-4">
                  <select
                    :value="user.role"
                    @change="updateUserRole(user._id, $event.target.value)"
                    class="bg-spotify-light-gray text-white rounded px-2 py-1 text-sm"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td class="py-3 px-4 text-spotify-text-gray">
                  {{ formatDate(user.createdAt) }}
                </td>
                <td class="py-3 px-4 text-spotify-text-gray">
                  {{ getUserSongCount(user._id) }}
                </td>
                <td class="py-3 px-4">
                  <button
                    v-if="user._id !== authStore.currentUser?._id"
                    @click="deleteUser(user._id)"
                    class="text-red-400 hover:text-red-300 transition-colors"
                  >
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Songs Management -->
      <div v-if="activeTab === 'songs'" class="bg-spotify-dark-gray rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-6">Tất cả bài hát</h2>
        <p v-if="errorMessage" class="text-red-400 text-sm mb-4">{{ errorMessage }}</p>
        <div v-if="allSongs.length > 0">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b border-spotify-light-gray">
                  <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                    Bài hát
                  </th>
                  <th class="text-left py-3 px-4 text-spotify-text-gray font medium">
                    Nghệ sĩ
                  </th>
                  <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                    Album
                  </th>
                  <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                    Tải lên bởi
                  </th>
                  <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                    Ngày tải
                  </th>
                  <th class="text-left py-3 px-4 text-spotify-text-gray font-medium">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="song in allSongs"
                  :key="song._id"
                  class="border-b border-spotify-light-gray hover:bg-spotify-light-gray transition-colors"
                >
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-3">
                      <div
                        class="w-10 h-10 bg-spotify-light-gray rounded flex items-center justify-center"
                      >
                        <img
                          v-if="song.coverImage"
                          :src="`/uploads/${song.coverImage}`"
                          :alt="song.title"
                          class="w-full h-full object-cover rounded"
                        />
                        <svg
                          v-else
                          class="w-5 h-5 text-spotify-text-gray"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"
                          />
                        </svg>
                      </div>
                      <span class="text-white font-medium">{{ song.title }}</span>
                    </div>
                  </td>
                  <td class="py-3 px-4 text-spotify-text-gray">{{ song.artist }}</td>
                  <td class="py-3 px-4 text-spotify-text-gray">
                    {{ song.album || "Single" }}
                  </td>
                  <td class="py-3 px-4 text-spotify-text-gray">
                    {{ song.uploadedBy?.username || "Unknown" }}
                  </td>
                  <td class="py-3 px-4 text-spotify-text-gray">
                    {{ formatDate(song.createdAt) }}
                  </td>
                  <td class="py-3 px-4">
                    <button
                      @click="deleteSongAdmin(song._id)"
                      class="text-red-400 hover:text-red-300 transition-colors"
                    >
                      <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fill-rule="evenodd"
                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                          clip-rule="evenodd"
                        />
                      </svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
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
          <p class="text-spotify-text-gray">Người dùng chưa tải lên bài hát nào</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import axios from "axios";

const router = useRouter();
const authStore = useAuthStore();
const activeTab = ref("users");
const users = ref([]);
const allSongs = ref([]);
const errorMessage = ref("");

const totalUsers = computed(() => users.value.length);
const totalSongs = computed(() => allSongs.value.length);
const totalAdmins = computed(() => users.value.filter((u) => u.role === "admin").length);

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const loadData = async () => {
  try {
    errorMessage.value = "";
    console.log("Fetching users and songs...");
    const [usersResponse, songsResponse] = await Promise.all([
      authStore.getAllUsers(),
      axios.get("http://localhost:5000/api/songs"), // Fixed endpoint
    ]);
    console.log("Users response:", usersResponse);
    console.log("Songs response:", songsResponse.data);
    users.value = usersResponse;
    allSongs.value = songsResponse.data;
  } catch (error) {
    errorMessage.value = error.response?.data?.message || "Không thể tải dữ liệu";
    console.error("Load data error:", error);
  }
};

const updateUserRole = async (userId, newRole) => {
  try {
    errorMessage.value = "";
    await authStore.updateUserRole(userId, newRole);
    await loadData();
  } catch (error) {
    errorMessage.value = error.response?.data?.message || "Không thể cập nhật vai trò";
    console.error("Update user role error:", error);
  }
};

const deleteUser = async (userId) => {
  if (confirm("Bạn có chắc chắn muốn xóa người dùng này?")) {
    try {
      errorMessage.value = "";
      await authStore.deleteUser(userId);
      await loadData();
    } catch (error) {
      errorMessage.value = error.response?.data?.message || "Không thể xóa người dùng";
      console.error("Delete user error:", error);
    }
  }
};

const deleteSongAdmin = async (songId) => {
  if (!confirm("Bạn có chắc chắn muốn xóa bài hát này?")) return;

  try {
    const token = authStore.token || localStorage.getItem("token");

    await axios.delete(`http://localhost:5000/api/songs/${songId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    alert("Đã xóa bài hát thành công");
    // 🔥 Gọi lại loadData() thay vì loadSongs()
    await loadData();
  } catch (error) {
    console.error("Delete song error:", error);
    alert(error.response?.data?.message || "Không thể xoá bài hát");
  }
};

const getUserSongCount = (userId) => {
  return allSongs.value.filter((song) => song.uploadedBy?._id === userId).length;
};

onMounted(async () => {
  if (!authStore.isAuthenticated || !authStore.isAdmin) {
    router.push("/");
    return;
  }
  await loadData();
});
</script>
