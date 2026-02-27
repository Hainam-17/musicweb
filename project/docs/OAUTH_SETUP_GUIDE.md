# Hướng dẫn thiết lập OAuth và Forgot Password

## 1. Cấu hình Environment Variables

Tạo file `.env` trong thư mục `musicweb-backend` với nội dung sau:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/musicweb

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here

# Server Configuration
PORT=5000
CLIENT_URL=http://localhost:3000

# Session Secret for OAuth
SESSION_SECRET=your-session-secret-key-here

# Email Configuration (for forgot password)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Facebook OAuth
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret

# Apple OAuth
APPLE_CLIENT_ID=your-apple-client-id
APPLE_TEAM_ID=your-apple-team-id
APPLE_KEY_ID=your-apple-key-id
APPLE_PRIVATE_KEY=your-apple-private-key
```

## 2. Thiết lập Google OAuth

1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project mới hoặc chọn project hiện có
3. Kích hoạt Google+ API
4. Tạo OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:5000/api/auth/google/callback`
5. Copy Client ID và Client Secret vào file `.env`

## 3. Thiết lập Facebook OAuth

1. Truy cập [Facebook Developers](https://developers.facebook.com/)
2. Tạo app mới
3. Thêm Facebook Login product
4. Cấu hình:
   - Valid OAuth Redirect URIs: `http://localhost:5000/api/auth/facebook/callback`
   - App Domains: `localhost`
5. Copy App ID và App Secret vào file `.env`

## 4. Thiết lập Apple OAuth

1. Truy cập [Apple Developer Portal](https://developer.apple.com/)
2. Tạo App ID với Sign In with Apple capability
3. Tạo Service ID
4. Tạo Private Key cho Sign In with Apple
5. Cấu hình:
   - Redirect URLs: `http://localhost:5000/api/auth/apple/callback`
6. Copy thông tin vào file `.env`

## 5. Thiết lập Email (Gmail)

1. Bật 2-Factor Authentication cho Gmail
2. Tạo App Password:
   - Vào Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Tạo password cho "Mail"
3. Copy App Password vào `EMAIL_PASSWORD`

## 6. Cài đặt Dependencies

```bash
cd musicweb-backend
npm install
```

## 7. Khởi chạy Server

```bash
npm run dev
```

## 8. Test các tính năng

- **OAuth Login**: Truy cập `/login` và click vào các nút Google/Facebook/Apple
- **Forgot Password**: Click "Quên mật khẩu?" và nhập email
- **Reset Password**: Check email và click link để reset password

## Lưu ý quan trọng

1. **Production**: Thay đổi `CLIENT_URL` thành domain thực tế
2. **HTTPS**: Bật HTTPS trong production và set `secure: true` trong session config
3. **Email**: Có thể sử dụng email service khác như SendGrid, Mailgun thay vì Gmail
4. **Apple OAuth**: Cần setup phức tạp hơn, có thể bỏ qua nếu không cần thiết

## Troubleshooting

- **OAuth redirect error**: Kiểm tra redirect URLs trong OAuth providers
- **Email không gửi được**: Kiểm tra App Password và 2FA settings
- **Session error**: Kiểm tra SESSION_SECRET trong .env

