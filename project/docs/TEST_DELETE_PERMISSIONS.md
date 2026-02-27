# Test Delete Comment Permissions

## Quyền xóa comment

### ✅ Logic đã được implement:

1. **Admin**: Có thể xóa mọi comment
2. **Chủ comment**: Có thể xóa comment của mình
3. **Chủ bài hát**: Có thể xóa comment trên bài hát của mình

### 🔧 Backend Logic (routes/comments.js)

```javascript
// Kiểm tra quyền xóa
const isAdmin = userRole === 'admin';
const isCommentOwner = comment.userId.toString() === userId;
const isSongOwner = comment.songId && 
                   comment.songId.uploadedBy && 
                   comment.songId.uploadedBy.toString() === userId;

if (!isAdmin && !isCommentOwner && !isSongOwner) {
  return res.status(403).json({ 
    message: 'Bạn không có quyền xóa comment này'
  });
}
```

### 🎨 Frontend Logic (CommentItem.vue)

```javascript
const canDeleteComment = (comment) => {
  if (!currentUser.value) return false;
  
  // Admin có thể xóa mọi comment
  if (currentUser.value.role === "admin") return true;
  
  // Người comment có thể xóa comment của mình
  if (comment.userId && comment.userId._id === currentUser.value._id) return true;
  
  // Chủ bài hát có thể xóa comment trên bài hát của mình
  if (
    comment.songId &&
    comment.songId.uploadedBy &&
    comment.songId.uploadedBy._id === currentUser.value._id
  )
    return true;
    
  return false;
};
```

## Cách test

### 1. Test với Admin user
1. Đăng nhập với tài khoản admin
2. Vào bất kỳ bài hát nào
3. Kiểm tra nút delete hiển thị cho tất cả comments
4. Test xóa comment thành công

### 2. Test với Chủ bài hát
1. Đăng nhập với tài khoản đã upload bài hát
2. Vào bài hát của mình
3. Kiểm tra nút delete hiển thị cho tất cả comments
4. Test xóa comment thành công

### 3. Test với Người comment
1. Đăng nhập với tài khoản thường
2. Tạo comment trên bài hát
3. Kiểm tra nút delete chỉ hiển thị cho comment của mình
4. Test xóa comment thành công

### 4. Test với User khác
1. Đăng nhập với tài khoản khác
2. Vào bài hát không phải của mình
3. Kiểm tra nút delete KHÔNG hiển thị cho comments của người khác
4. Test không thể xóa comment (403 error)

## Debug Information

### Console logs sẽ hiển thị:

```javascript
🔍 canDeleteComment check: {
  currentUser: { _id: "...", username: "...", role: "..." },
  comment: { 
    _id: "...", 
    userId: { _id: "...", username: "..." },
    songId: { 
      _id: "...", 
      uploadedBy: { _id: "...", username: "..." }
    }
  },
  isAdmin: true/false,
  isCommentOwner: true/false,
  isSongOwner: true/false
}
```

### Backend logs sẽ hiển thị:

```javascript
🔍 Permission check: { 
  isAdmin: true/false, 
  isCommentOwner: true/false, 
  isSongOwner: true/false,
  commentUserId: "...",
  currentUserId: "...",
  songUploadedBy: "..."
}
```

## Expected Results

### ✅ Admin User
- Có thể xóa mọi comment
- `isAdmin: true`
- Nút delete hiển thị cho tất cả comments

### ✅ Song Owner
- Có thể xóa comment trên bài hát của mình
- `isSongOwner: true`
- Nút delete hiển thị cho comments trên bài hát của mình

### ✅ Comment Owner
- Có thể xóa comment của mình
- `isCommentOwner: true`
- Nút delete chỉ hiển thị cho comment của mình

### ❌ Other Users
- Không thể xóa comment của người khác
- `isAdmin: false, isCommentOwner: false, isSongOwner: false`
- Nút delete không hiển thị

## Troubleshooting

### Issue: Nút delete không hiển thị
**Check:**
1. User đã đăng nhập chưa?
2. Comment có thông tin `songId.uploadedBy` không?
3. User ID có match không?

### Issue: 403 Forbidden khi xóa
**Check:**
1. Backend logs để xem permission check
2. Database có populate đúng `songId.uploadedBy` không?
3. User role có đúng không?

### Issue: Comment không được xóa
**Check:**
1. API call có thành công không?
2. Frontend có update state không?
3. Database có xóa comment không?

## Test Cases

### Test Case 1: Admin xóa comment
```
User: admin
Comment: của user khác
Expected: ✅ Có thể xóa
```

### Test Case 2: Chủ bài hát xóa comment
```
User: chủ bài hát
Comment: của user khác trên bài hát của mình
Expected: ✅ Có thể xóa
```

### Test Case 3: Người comment xóa comment của mình
```
User: người comment
Comment: của chính mình
Expected: ✅ Có thể xóa
```

### Test Case 4: User thường xóa comment của người khác
```
User: user thường
Comment: của user khác trên bài hát của người khác
Expected: ❌ Không thể xóa
```

## Success Criteria

Hệ thống hoạt động đúng khi:

- ✅ Admin có thể xóa mọi comment
- ✅ Chủ bài hát có thể xóa comment trên bài hát của mình
- ✅ Người comment có thể xóa comment của mình
- ✅ User khác không thể xóa comment của người khác
- ✅ UI hiển thị nút delete đúng theo quyền
- ✅ Backend validate quyền chính xác
- ✅ Error messages rõ ràng

