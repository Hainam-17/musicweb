<template>
  <!-- Empty template - we'll use render function -->
</template>

<script>
import { ref, computed, h, defineComponent } from "vue";
import { useCommentStore } from "../stores/comment";
import { useAuthStore } from "../stores/auth";

export default defineComponent({
  name: "CommentItem",

  props: {
    comment: {
      type: Object,
      required: true,
      default: () => ({}),
    },
    depth: {
      type: Number,
      default: 0,
    },
  },

  emits: ["reply", "edit", "delete"],

  setup(props, { emit }) {
    const commentStore = useCommentStore();
    const authStore = useAuthStore();

    // Local state
    const showReplyForm = ref(false);
    const replyContent = ref("");
    const showReplies = ref(true);
    const isEditing = ref(false);
    const editingContent = ref("");

    // Computed
    const isLoggedIn = computed(() => authStore.isAuthenticated || false);
    const currentUser = computed(() => authStore.user || {});
    const loading = computed(() => commentStore.loading || false);

    const hasReplies = computed(() => {
      return (
        props.comment?.replies &&
        Array.isArray(props.comment.replies) &&
        props.comment.replies.length > 0
      );
    });

    const totalRepliesCount = computed(() => {
      if (!props.comment?.replies || !Array.isArray(props.comment.replies)) return 0;
      let count = props.comment.replies.length;
      const countNestedReplies = (replies) => {
        replies.forEach((reply) => {
          if (reply.replies && Array.isArray(reply.replies)) {
            count += reply.replies.length;
            countNestedReplies(reply.replies);
          }
        });
      };
      countNestedReplies(props.comment.replies);
      return count;
    });

    // Helper functions
    const getUsernameInitial = (comment) => {
      if (!comment?.userId?.username) return "U";
      return comment.userId.username.charAt(0).toUpperCase();
    };

    const getCurrentUserInitial = () => {
      if (!currentUser.value?.username) return "U";
      return currentUser.value.username.charAt(0).toUpperCase();
    };

    const formatTime = (dateString) => {
      if (!dateString) return "Vừa xong";
      try {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        if (diffInSeconds < 60) return "Vừa xong";
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
        if (diffInSeconds < 2592000)
          return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
        return date.toLocaleDateString("vi-VN");
      } catch (error) {
        return "Vừa xong";
      }
    };

    // Methods với SAFE CHECKS
    const startReply = () => {
      showReplyForm.value = true;
      replyContent.value = "";
      showReplies.value = true;
    };

    const cancelReply = () => {
      showReplyForm.value = false;
      replyContent.value = "";
    };

    const submitReply = async () => {
      if (!replyContent.value.trim()) return;
      try {
        const songId = props.comment?.songId?._id || props.comment?.songId;
        if (!songId) return;
        await commentStore.addComment(songId, replyContent.value, props.comment._id);
        cancelReply();
        showReplies.value = true;
      } catch (error) {
        console.error("Error adding reply:", error);
      }
    };

    const startEditing = () => {
      isEditing.value = true;
      editingContent.value = props.comment?.content || "";
    };

    const cancelEdit = () => {
      isEditing.value = false;
      editingContent.value = "";
    };

    const saveEdit = async () => {
      if (!editingContent.value.trim()) return;
      try {
        await commentStore.updateComment(props.comment._id, editingContent.value);
        isEditing.value = false;
      } catch (error) {
        console.error("Error updating comment:", error);
      }
    };

    const deleteComment = async () => {
      if (!confirm("Bạn có chắc chắn muốn xóa bình luận này?")) return;
      try {
        await commentStore.deleteComment(props.comment._id);
        emit("delete", props.comment._id);
      } catch (error) {
        console.error("Error deleting comment:", error);
      }
    };

    const toggleRepliesVisibility = () => {
      showReplies.value = !showReplies.value;
    };

    const toggleReaction = async (reactionType) => {
      if (!isLoggedIn.value) return;
      try {
        await commentStore.toggleReaction(props.comment._id, reactionType);
      } catch (error) {
        console.error("Error toggling reaction:", error);
      }
    };

    // SAFE VERSION của các hàm
    const getUserReaction = (comment) => {
      if (!comment || !currentUser.value || !currentUser.value._id) return null;
      return commentStore.getUserReaction(comment, currentUser.value);
    };

    const getReactionCount = (comment, type) => {
      if (!comment) return 0;
      return commentStore.getReactionCount(comment, type) || 0;
    };

    const canEditComment = (comment) => {
      if (!currentUser.value || !comment || !comment.userId || !currentUser.value._id)
        return false;
      return comment.userId._id === currentUser.value._id;
    };

    const canDeleteComment = (comment) => {
      if (!currentUser.value || !currentUser.value._id) return false;
      return commentStore.canDeleteComment(comment, currentUser.value);
    };

    const isSongOwner = (comment) => {
      if (!comment || !currentUser.value || !currentUser.value._id) return false;
      return commentStore.isSongOwner(comment, currentUser.value);
    };

    const isCommentOwner = (comment) => {
      return (
        currentUser.value &&
        currentUser.value._id &&
        comment?.userId &&
        comment.userId._id === currentUser.value._id
      );
    };

    // Reaction buttons component
    const renderReactionButtons = (comment) => {
      if (!isLoggedIn.value) return null;

      const reactions = [
        { type: "like", emoji: "👍", color: "blue" },
        { type: "love", emoji: "❤️", color: "red" },
        { type: "laugh", emoji: "😂", color: "yellow" },
        { type: "wow", emoji: "😮", color: "purple" },
      ];

      return h("div", { class: "flex items-center gap-2 mb-2" }, [
        h(
          "div",
          { class: "flex items-center gap-1" },
          reactions.map((reaction) => {
            const userReaction = getUserReaction(comment);
            const count = getReactionCount(comment, reaction.type);
            const isActive = userReaction === reaction.type;

            return h(
              "button",
              {
                onClick: () => toggleReaction(reaction.type),
                class: [
                  "flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-colors",
                  isActive
                    ? `bg-${reaction.color}-500 text-white`
                    : "bg-spotify-light-gray text-spotify-text-gray hover:bg-gray-600",
                ],
                title: reaction.type.charAt(0).toUpperCase() + reaction.type.slice(1),
              },
              [h("span", reaction.emoji), count > 0 ? h("span", count) : null]
            );
          })
        ),
      ]);
    };

    // Reply form component
    const renderReplyForm = (comment) => {
      if (!showReplyForm.value) return null;

      return h("div", { class: "mt-3 space-y-2" }, [
        h("div", { class: "flex gap-3" }, [
          h(
            "div",
            {
              class:
                "w-6 h-6 bg-spotify-light-gray rounded-full flex items-center justify-center flex-shrink-0",
            },
            getCurrentUserInitial()
          ),
          h("div", { class: "flex-1" }, [
            h("div", { class: "text-xs text-spotify-text-gray mb-1" }, [
              "Trả lời ",
              h(
                "span",
                { class: "text-spotify-green" },
                `@${comment?.userId?.username || "người dùng"}`
              ),
            ]),
            h("textarea", {
              value: replyContent.value,
              onInput: (e) => {
                replyContent.value = e.target.value;
              },
              placeholder: `Trả lời @${comment?.userId?.username || "người dùng"}...`,
              class:
                "w-full bg-spotify-light-gray text-white placeholder-spotify-text-gray rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-spotify-green text-sm",
              rows: 2,
              maxlength: 500,
            }),
            h("div", { class: "flex items-center justify-between mt-2" }, [
              h(
                "span",
                { class: "text-xs text-spotify-text-gray" },
                `${replyContent.value.length}/500`
              ),
              h("div", { class: "flex gap-2" }, [
                h(
                  "button",
                  {
                    onClick: submitReply,
                    disabled: !replyContent.value.trim() || loading.value,
                    class:
                      "bg-spotify-green hover:bg-spotify-green-light disabled:bg-gray-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors",
                  },
                  "Trả lời"
                ),
                h(
                  "button",
                  {
                    onClick: cancelReply,
                    class:
                      "bg-gray-600 hover:bg-gray-500 text-white px-3 py-1 rounded text-xs font-medium transition-colors",
                  },
                  "Hủy"
                ),
              ]),
            ]),
          ]),
        ]),
      ]);
    };

    // Edit form component
    const renderEditForm = (comment) => {
      if (!isEditing.value) return null;

      return h("div", { class: "space-y-2 mb-2" }, [
        h("textarea", {
          value: editingContent.value,
          onInput: (e) => {
            editingContent.value = e.target.value;
          },
          class:
            "w-full bg-spotify-light-gray text-white rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-spotify-green text-sm",
          rows: 2,
          maxlength: 500,
        }),
        h("div", { class: "flex items-center justify-between" }, [
          h(
            "span",
            { class: "text-xs text-spotify-text-gray" },
            `${editingContent.value.length}/500`
          ),
          h("div", { class: "flex gap-2" }, [
            h(
              "button",
              {
                onClick: saveEdit,
                disabled: !editingContent.value.trim() || loading.value,
                class:
                  "bg-spotify-green hover:bg-spotify-green-light disabled:bg-gray-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors",
              },
              "Lưu"
            ),
            h(
              "button",
              {
                onClick: cancelEdit,
                class:
                  "bg-gray-600 hover:bg-gray-500 text-white px-3 py-1 rounded text-xs font-medium transition-colors",
              },
              "Hủy"
            ),
          ]),
        ]),
      ]);
    };

    // Action buttons component
    const renderActionButtons = (comment, depth) => {
      if (!isLoggedIn.value) return null;

      return h("div", { class: "flex items-center gap-1" }, [
        // Reply button
        ...(depth < 9
          ? [
              h(
                "button",
                {
                  onClick: startReply,
                  class: "text-spotify-text-gray hover:text-white transition-colors p-1",
                  title: "Trả lời",
                },
                h(
                  "svg",
                  {
                    class: "w-4 h-4",
                    fill: "currentColor",
                    viewBox: "0 0 20 20",
                  },
                  [
                    h("path", {
                      "fill-rule": "evenodd",
                      d:
                        "M7.707 3.293a1 1 0 010 1.414L5.414 7H11a7 7 0 017 7v2a1 1 0 11-2 0v-2a5 5 0 00-5-5H5.414l2.293 2.293a1 1 0 11-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z",
                      "clip-rule": "evenodd",
                    }),
                  ]
                )
              ),
            ]
          : []),

        // Edit button
        ...(canEditComment(comment)
          ? [
              h(
                "button",
                {
                  onClick: startEditing,
                  class: "text-spotify-text-gray hover:text-white transition-colors p-1",
                  title: "Chỉnh sửa",
                },
                h(
                  "svg",
                  {
                    class: "w-4 h-4",
                    fill: "currentColor",
                    viewBox: "0 0 20 20",
                  },
                  [
                    h("path", {
                      d:
                        "M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z",
                    }),
                  ]
                )
              ),
            ]
          : []),

        // Delete button
        ...(canDeleteComment(comment)
          ? [
              h(
                "button",
                {
                  onClick: deleteComment,
                  class:
                    "text-spotify-text-gray hover:text-red-400 transition-colors p-1",
                  title: "Xóa",
                },
                h(
                  "svg",
                  {
                    class: "w-4 h-4",
                    fill: "currentColor",
                    viewBox: "0 0 20 20",
                  },
                  [
                    h("path", {
                      "fill-rule": "evenodd",
                      d: "M9 2a1 1 0 000 2h2a1 1 0 100-2H9z",
                      "clip-rule": "evenodd",
                    }),
                    h("path", {
                      "fill-rule": "evenodd",
                      d:
                        "M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z",
                      "clip-rule": "evenodd",
                    }),
                  ]
                )
              ),
            ]
          : []),
      ]);
    };

    // Recursive component for nested replies
    const CommentItemRecursive = (comment, depth) => {
      return h(
        "div",
        {
          class: "comment-item",
          style: { marginLeft: `${depth * 20}px` },
        },
        [
          // Main comment content
          h(
            "div",
            {
              class:
                "flex gap-3 p-3 hover:bg-spotify-light-gray rounded-lg transition-colors group",
            },
            [
              // Avatar
              h(
                "div",
                {
                  class:
                    "w-8 h-8 bg-spotify-light-gray rounded-full flex items-center justify-center flex-shrink-0",
                },
                getUsernameInitial(comment)
              ),

              // Comment content
              h("div", { class: "flex-1 min-w-0" }, [
                // User info & actions
                h("div", { class: "flex items-center justify-between mb-1" }, [
                  h("div", { class: "flex items-center gap-2 flex-wrap" }, [
                    h(
                      "span",
                      { class: "text-white text-sm font-medium" },
                      comment?.userId?.username || "Người dùng"
                    ),

                    // Tag người được reply (chỉ cho replies)
                    ...(depth > 0 && comment.parentCommentId
                      ? [
                          h(
                            "span",
                            { class: "text-spotify-green text-sm" },
                            `@${props.comment?.userId?.username || "người dùng"}`
                          ),
                        ]
                      : []),

                    // Badges
                    ...(isSongOwner(comment)
                      ? [
                          h(
                            "span",
                            {
                              class:
                                "text-xs bg-spotify-green text-white px-2 py-1 rounded-full",
                              title: "Chủ bài hát",
                            },
                            "Chủ bài hát"
                          ),
                        ]
                      : []),

                    ...(isCommentOwner(comment)
                      ? [
                          h(
                            "span",
                            {
                              class:
                                "text-xs bg-blue-500 text-white px-2 py-1 rounded-full",
                              title: "Người bình luận",
                            },
                            "Bạn"
                          ),
                        ]
                      : []),

                    h(
                      "span",
                      { class: "text-spotify-text-gray text-xs" },
                      formatTime(comment?.createdAt)
                    ),

                    ...(comment?.updatedAt !== comment?.createdAt
                      ? [
                          h(
                            "span",
                            {
                              class: "text-spotify-text-gray text-xs",
                            },
                            "(đã chỉnh sửa)"
                          ),
                        ]
                      : []),

                    ...(depth > 0
                      ? [
                          h(
                            "span",
                            {
                              class: "text-xs text-gray-500",
                            },
                            `Cấp ${depth + 1}`
                          ),
                        ]
                      : []),
                  ]),

                  // Action buttons
                  renderActionButtons(comment, depth),
                ]),

                // Comment text or edit form
                isEditing.value && comment._id === props.comment._id
                  ? renderEditForm(comment)
                  : h(
                      "div",
                      { class: "text-white text-sm mb-2" },
                      comment?.content || ""
                    ),

                // Reaction buttons
                renderReactionButtons(comment),

                // Reply form
                showReplyForm.value && comment._id === props.comment._id
                  ? renderReplyForm(comment)
                  : null,

                // View replies button
                ...(hasReplies.value && comment._id === props.comment._id
                  ? [
                      h("div", { class: "mt-2" }, [
                        h(
                          "button",
                          {
                            onClick: toggleRepliesVisibility,
                            class:
                              "text-spotify-text-gray hover:text-white text-xs font-medium transition-colors",
                          },
                          `${showReplies.value ? "Ẩn" : "Xem"} ${
                            totalRepliesCount.value
                          } trả lời`
                        ),
                      ]),
                    ]
                  : []),
              ]),
            ]
          ),

          // Nested replies của reply (đệ quy)
          ...(showReplies.value && comment.replies && comment.replies.length > 0
            ? [
                h("div", { class: "mt-3" }, [
                  h(
                    "div",
                    { class: "border-l-2 border-spotify-text-gray pl-4 space-y-3" },
                    comment.replies.map((nestedReply) =>
                      CommentItemRecursive(nestedReply, depth + 1)
                    )
                  ),
                ]),
              ]
            : []),
        ]
      );
    };

    // Render function chính
    return () => {
      try {
        return CommentItemRecursive(props.comment, props.depth);
      } catch (error) {
        console.error("Error rendering comment item:", error);
        return h("div", { class: "text-red-500 p-2" }, "Lỗi hiển thị bình luận");
      }
    };
  },
});
</script>

<style scoped>
.comment-item {
  transition: all 0.2s ease;
}

.comment-item:hover {
  background-color: rgba(255, 255, 255, 0.05);
}
</style>
