<template>
  <div class="comment-list">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h3 class="text-xl font-bold text-white">Bình luận</h3>
        <p class="text-spotify-text-gray text-sm mt-1">{{ totalComments }} bình luận</p>
      </div>
      <button
        @click="$emit('close')"
        class="text-spotify-text-gray hover:text-white transition-colors p-2 hover:bg-white hover:bg-opacity-10 rounded-full"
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

    <!-- Add Comment Form -->
    <div
      v-if="isLoggedIn"
      class="mb-6 p-4 bg-spotify-card rounded-xl border border-spotify-light-gray"
    >
      <div class="flex gap-3">
        <div
          class="w-10 h-10 bg-gradient-to-br from-spotify-green to-green-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg"
        >
          <span class="text-white font-bold text-sm">
            {{ currentUser?.username?.charAt(0).toUpperCase() }}
          </span>
        </div>
        <div class="flex-1">
          <textarea
            v-model="newCommentContent"
            placeholder="Viết bình luận của bạn..."
            class="w-full bg-spotify-light-gray text-white placeholder-spotify-text-gray rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-spotify-green focus:border-transparent transition-all duration-200"
            rows="3"
            maxlength="500"
          ></textarea>
          <div class="flex items-center justify-between mt-3">
            <span class="text-xs text-spotify-text-gray">
              {{ newCommentContent.length }}/500
            </span>
            <button
              @click="addComment"
              :disabled="!newCommentContent.trim() || commentStore.loading"
              class="bg-spotify-green hover:bg-green-600 disabled:bg-gray-600 text-white px-6 py-2 rounded-full text-sm font-semibold transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg"
            >
              {{ commentStore.loading ? "Đang gửi..." : "Đăng bình luận" }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Login Prompt -->
    <div
      v-else
      class="mb-6 p-6 bg-gradient-to-r from-spotify-card to-spotify-light-gray rounded-xl border border-spotify-light-gray text-center"
    >
      <div
        class="w-16 h-16 bg-spotify-green rounded-full flex items-center justify-center mx-auto mb-4"
      >
        <svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 005 10a6 6 0 0112 0c0 .777-.166 1.516-.464 2.191A5 5 0 0010 11z"
            clip-rule="evenodd"
          />
        </svg>
      </div>
      <h4 class="text-white font-semibold mb-2">Tham gia cuộc trò chuyện</h4>
      <p class="text-spotify-text-gray text-sm mb-4">
        Đăng nhập để bình luận, tương tác và kết nối với cộng đồng
      </p>
      <button
        @click="$emit('login')"
        class="bg-spotify-green hover:bg-green-600 text-white px-8 py-3 rounded-full text-sm font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
      >
        Đăng nhập ngay
      </button>
    </div>

    <!-- Comments List -->
    <div class="space-y-4 max-h-96 overflow-y-auto">
      <div v-if="loading && comments.length === 0" class="text-center py-8">
        <div
          class="animate-spin w-8 h-8 border-2 border-spotify-green border-t-transparent rounded-full mx-auto mb-2"
        ></div>
        <p class="text-spotify-text-gray">Đang tải bình luận...</p>
      </div>

      <div v-else-if="comments.length === 0" class="text-center py-8">
        <svg
          class="w-12 h-12 text-spotify-text-gray mx-auto mb-2"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fill-rule="evenodd"
            d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z"
            clip-rule="evenodd"
          />
        </svg>
        <p class="text-spotify-text-gray">Chưa có bình luận nào</p>
        <p class="text-spotify-text-gray text-sm">Hãy là người đầu tiên bình luận!</p>
      </div>

      <div v-else class="space-y-4">
        <!-- Sử dụng component đệ quy CommentItem -->
        <CommentItem
          v-for="comment in comments"
          :key="comment._id"
          :comment="comment"
          :depth="0"
          @reply="handleReply"
          @edit="handleEdit"
          @delete="handleDelete"
        />
      </div>
    </div>

    <!-- Load More Button -->
    <div
      v-if="hasMoreComments"
      class="text-center mt-6 pt-4 border-t border-spotify-light-gray"
    >
      <button
        @click="loadMoreComments"
        :disabled="commentStore.loading"
        class="bg-spotify-light-gray hover:bg-spotify-card text-spotify-green hover:text-green-400 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 transform hover:scale-105 border border-spotify-green border-opacity-30 hover:border-opacity-50"
      >
        {{ commentStore.loading ? "Đang tải..." : "📥 Tải thêm bình luận" }}
      </button>
    </div>

    <!-- Error Message -->
    <div
      v-if="error"
      class="mt-4 p-3 bg-red-900 bg-opacity-20 border border-red-500 rounded-lg"
    >
      <p class="text-red-400 text-sm">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick, onUnmounted } from "vue";
import { useCommentStore } from "../stores/comment";
import { useAuthStore } from "../stores/auth";
import CommentItem from "./CommentItem.vue";

const props = defineProps({
  songId: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(["close", "login"]);

const commentStore = useCommentStore();
const authStore = useAuthStore();

const newCommentContent = ref("");
const currentPage = ref(1);
const hasMoreComments = ref(true);

const comments = computed(() => commentStore.currentSongComments);
const loading = computed(() => commentStore.isLoading);
const error = computed(() => commentStore.getError);
const isLoggedIn = computed(() => authStore.isAuthenticated);
const currentUser = computed(() => authStore.user);

// Biến để theo dõi component lifecycle
const isComponentMounted = ref(false);

// Load comments when component mounts or songId changes
onMounted(() => {
  isComponentMounted.value = true;
  loadComments();
});

// Watch songId changes properly
watch(
  () => props.songId,
  (newSongId, oldSongId) => {
    if (newSongId !== oldSongId) {
      resetAndLoadComments();
    }
  }
);

// Event handlers cho CommentItem
const handleReply = (commentId) => {
  console.log('Reply to comment:', commentId);
};

const handleEdit = (commentId) => {
  console.log('Edit comment:', commentId);
};

const handleDelete = (commentId) => {
  console.log('Delete comment:', commentId);
};

const loadComments = async () => {
  try {
    const result = await commentStore.fetchComments(props.songId, currentPage.value);
    hasMoreComments.value = currentPage.value < result.totalPages;
  } catch (err) {
    console.error("Error loading comments:", err);
  }
};

const resetAndLoadComments = () => {
  currentPage.value = 1;
  hasMoreComments.value = true;
  commentStore.resetComments();
  loadComments();
};

const loadMoreComments = async () => {
  if (loading.value || !hasMoreComments.value) return;
  currentPage.value++;
  await loadComments();
};

const addComment = async () => {
  if (!newCommentContent.value.trim()) return;

  try {
    await commentStore.addComment(props.songId, newCommentContent.value);
    newCommentContent.value = "";
  } catch (err) {
    console.error("Error adding comment:", err);
  }
};

// Các function cũ đã được chuyển vào CommentItem component

// Cleanup khi component unmount
onUnmounted(() => {
  isComponentMounted.value = false;
});
</script>

<style scoped>
.comment-list {
  max-height: 80vh;
  overflow-y: auto;
}

.comment-list::-webkit-scrollbar {
  width: 6px;
}

.comment-list::-webkit-scrollbar-track {
  background: #2a2a2a;
}

.comment-list::-webkit-scrollbar-thumb {
  background: #4a4a4a;
  border-radius: 3px;
}

.comment-list::-webkit-scrollbar-thumb:hover {
  background: #6a6a6a;
}
</style>
