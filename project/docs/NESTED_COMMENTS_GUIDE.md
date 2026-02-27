# Hướng dẫn sử dụng Nested Comments System

## Tổng quan
Hệ thống comment đã được cải thiện để hỗ trợ reply nhiều tầng như Facebook, với khả năng reply lên đến 10 cấp.

## Tính năng mới

### 1. Nested Comments Structure
- **Comment gốc**: Các comment chính của bài hát
- **Replies**: Có thể reply cho comment gốc hoặc reply khác
- **Nested Replies**: Hỗ trợ reply lên đến 10 cấp độ sâu
- **Visual Indentation**: Mỗi cấp reply sẽ được indent 20px để dễ phân biệt

### 2. Cải thiện Backend

#### Model Comment
```javascript
// Các trường mới được thêm:
- depth: Number (theo dõi độ sâu của reply)
- repliesCount: Number (đếm số replies để tối ưu hiệu suất)
- status: String (để hỗ trợ moderation)

// Static methods mới:
- Comment.getNestedComments() // Lấy comments với nested structure
- Comment.getRepliesRecursive() // Lấy replies đệ quy
```

#### API Routes
- `GET /api/comments/:songId` - Lấy comments với nested replies
- `GET /api/comments/:commentId/replies` - Lấy replies của một comment cụ thể
- `POST /api/comments` - Tạo comment hoặc reply (hỗ trợ parentCommentId)

### 3. Cải thiện Frontend

#### CommentItem Component
- Component mới để hiển thị comment đệ quy
- Tự động indent theo độ sâu
- Hiển thị cấp độ reply
- Hỗ trợ reply, edit, delete cho mọi cấp

#### CommentList Component
- Sử dụng CommentItem để hiển thị nested structure
- Đơn giản hóa logic hiển thị

#### Comment Store
- Cải thiện functions để xử lý nested structure:
  - `addReplyToComment()` - Thêm reply vào comment (đệ quy)
  - `updateCommentInState()` - Cập nhật comment trong state (đệ quy)
  - `removeCommentFromState()` - Xóa comment khỏi state (đệ quy)

## Cách sử dụng

### 1. Tạo Comment
```javascript
// Comment gốc
await commentStore.addComment(songId, "Nội dung comment");

// Reply cho comment
await commentStore.addComment(songId, "Nội dung reply", parentCommentId);
```

### 2. Hiển thị Nested Comments
```vue
<template>
  <CommentItem
    v-for="comment in comments"
    :key="comment._id"
    :comment="comment"
    :depth="0"
    @reply="handleReply"
    @edit="handleEdit"
    @delete="handleDelete"
  />
</template>
```

### 3. API Usage

#### Lấy comments với nested structure
```javascript
GET /api/comments/:songId?page=1&limit=20&maxDepth=5
```

#### Tạo reply
```javascript
POST /api/comments
{
  "songId": "song_id",
  "content": "Nội dung reply",
  "parentCommentId": "parent_comment_id" // null nếu là comment gốc
}
```

## Giới hạn và Tối ưu

### Giới hạn
- **Độ sâu tối đa**: 10 cấp nested
- **Số replies mỗi cấp**: 10 replies (có thể tùy chỉnh)
- **Độ dài comment**: 500 ký tự

### Tối ưu hiệu suất
- **Indexes**: Đã thêm indexes cho depth, status
- **Pagination**: Hỗ trợ phân trang cho comments và replies
- **Lazy Loading**: Chỉ load replies khi cần thiết
- **Caching**: Store comments trong memory để giảm API calls

## Visual Features

### 1. Indentation
- Comment gốc: 0px indent
- Reply cấp 1: 20px indent
- Reply cấp 2: 40px indent
- ...và cứ thế tăng 20px cho mỗi cấp

### 2. Visual Indicators
- **Border**: Đường viền bên trái cho replies
- **Depth Badge**: Hiển thị cấp độ reply
- **User Badges**: Phân biệt chủ bài hát, người comment

### 3. Interactive Elements
- **Reply Button**: Chỉ hiện nếu chưa đạt độ sâu tối đa
- **Show/Hide Replies**: Toggle hiển thị replies
- **Reactions**: Like, Love, Laugh, Wow cho mọi cấp

## Troubleshooting

### 1. Reply không hiển thị
- Kiểm tra parentCommentId có đúng không
- Kiểm tra depth có vượt quá 10 không
- Kiểm tra console logs để debug

### 2. Performance Issues
- Giảm maxDepth trong API call
- Giảm limit số comments mỗi page
- Kiểm tra database indexes

### 3. UI Issues
- Kiểm tra CSS cho indentation
- Kiểm tra responsive design
- Kiểm tra scroll behavior

## Future Enhancements

1. **Real-time Updates**: WebSocket cho live comments
2. **Mention System**: @username trong comments
3. **Rich Text**: Hỗ trợ markdown, emoji
4. **Moderation Tools**: Admin tools để quản lý comments
5. **Analytics**: Thống kê engagement của comments

## Testing

Để test tính năng nested comments:

1. Tạo một comment gốc
2. Reply cho comment đó
3. Reply cho reply (nested reply)
4. Tiếp tục đến cấp 10 để test giới hạn
5. Test các tính năng edit, delete, reactions
6. Test responsive design trên mobile

## API Examples

### Tạo comment gốc
```bash
curl -X POST http://localhost:5000/api/comments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "songId": "song_id",
    "content": "Bài hát này hay quá!"
  }'
```

### Tạo reply
```bash
curl -X POST http://localhost:5000/api/comments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "songId": "song_id",
    "content": "Mình cũng thích!",
    "parentCommentId": "parent_comment_id"
  }'
```

### Lấy comments với nested structure
```bash
curl http://localhost:5000/api/comments/song_id?maxDepth=5
```
