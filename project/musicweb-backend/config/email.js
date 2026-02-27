const nodemailer = require('nodemailer');

// ✅ PRODUCTION: Tạo transporter với cấu hình SMTP trực tiếp
const createTransporter = () => {
  return nodemailer.createTransport({
    // ✅ THAY ĐỔI: Dùng SMTP settings thay vì 'service: gmail'
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    },
    // ✅ THÊM: TLS options để fix lỗi kết nối
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetToken) => {
  // ✅ DEBUG: Kiểm tra môi trường
  console.log('🔧 DEBUG - NODE_ENV:', process.env.NODE_ENV);
  console.log('🔧 DEBUG - EMAIL_USER:', process.env.EMAIL_USER ? '✅ Set' : '❌ Not set');
  console.log('🔧 DEBUG - EMAIL_PASSWORD length:', process.env.EMAIL_PASSWORD ? process.env.EMAIL_PASSWORD.length : 'Not set');

  const transporter = createTransporter();
  
  try {
    // ✅ PRODUCTION: Validate environment variables
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.error('❌ Email environment variables missing');
      return false;
    }

    console.log('📧 Attempting to send email to:', email);
    console.log('🔧 Using SMTP: smtp.gmail.com:587');

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
    
    const mailOptions = {
      from: `"Sportifree" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Khôi phục mật khẩu - Sportifree',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1db954, #1ed760); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">🎵 Sportifree</h1>
          </div>
          
          <div style="padding: 30px; background: #f9f9f9;">
            <h2 style="color: #333; margin-bottom: 20px;">Khôi phục mật khẩu</h2>
            
            <p style="color: #666; line-height: 1.6;">
              Chúng tôi nhận được yêu cầu khôi phục mật khẩu cho tài khoản của bạn. 
              Nhấp vào nút bên dưới để đặt lại mật khẩu:
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background: linear-gradient(45deg, #1db954, #1ed760); 
                        color: white; 
                        padding: 15px 30px; 
                        text-decoration: none; 
                        border-radius: 25px; 
                        display: inline-block; 
                        font-weight: bold;">
                Đặt lại mật khẩu
              </a>
            </div>
            
            <p style="color: #666; line-height: 1.6; font-size: 14px;">
              <strong>Hoặc copy link sau:</strong><br>
              <code style="background: #eee; padding: 10px; border-radius: 5px; word-break: break-all;">${resetUrl}</code>
            </p>
            
            <p style="color: #666; line-height: 1.6; font-size: 14px;">
              Nếu bạn không yêu cầu khôi phục mật khẩu, vui lòng bỏ qua email này.
              Link này sẽ hết hạn sau 1 giờ.
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="color: #999; font-size: 12px; text-align: center;">
              © 2024 Sportifree. Tất cả quyền được bảo lưu.
            </p>
          </div>
        </div>
      `,
      text: `Khôi phục mật khẩu Sportifree\n\nVui lòng truy cập link sau để đặt lại mật khẩu:\n${resetUrl}\n\nLink hết hạn sau 1 giờ.`
    };

    // ✅ TEST: Kiểm tra kết nối trước khi gửi
    console.log('🔧 Testing SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection successful!');

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent successfully to:', email);
    console.log('📨 Message ID:', result.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending password reset email:', error.message);
    
    // ✅ PRO: Phân loại lỗi chi tiết
    if (error.code === 'EAUTH') {
      console.error('❌ AUTHENTICATION FAILED');
      console.error('🔧 Possible solutions:');
      console.error('1. Create new App Password: https://myaccount.google.com/apppasswords');
      console.error('2. Enable 2FA if not enabled');
      console.error('3. Check for spaces in App Password');
      console.error('4. Try different SMTP port (465)');
    } else if (error.code === 'ECONNECTION') {
      console.error('❌ CONNECTION FAILED - Check network/firewall');
    } else if (error.code === 'EENVELOPE') {
      console.error('❌ INVALID EMAIL ADDRESS');
    } else {
      console.error('❌ UNKNOWN ERROR:', error);
    }
    
    return false;
  }
};

// Send welcome email for OAuth users
const sendWelcomeEmail = async (email, username) => {
  const transporter = createTransporter();
  
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.error('❌ Email environment variables missing');
      return false;
    }

    const mailOptions = {
      from: `"Sportifree" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Chào mừng đến với Sportifree! 🎵',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1db954, #1ed760); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">🎵 Sportifree</h1>
          </div>
          
          <div style="padding: 30px; background: #f9f9f9;">
            <h2 style="color: #333; margin-bottom: 20px;">Chào mừng ${username}!</h2>
            
            <p style="color: #666; line-height: 1.6;">
              Cảm ơn bạn đã đăng ký tài khoản tại Sportifree! 
              Bây giờ bạn có thể khám phá hàng ngàn bài hát tuyệt vời.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
              <h3 style="color: #1db954; margin-top: 0;">Những gì bạn có thể làm:</h3>
              <ul style="color: #666; line-height: 1.8;">
                <li>🎵 Nghe nhạc chất lượng cao</li>
                <li>❤️ Thêm bài hát vào yêu thích</li>
                <li>📝 Tạo playlist cá nhân</li>
                <li>💬 Bình luận và chia sẻ</li>
              </ul>
            </div>
            
            <p style="color: #666; line-height: 1.6; font-size: 14px;">
              Nếu bạn có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với chúng tôi.
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="color: #999; font-size: 12px; text-align: center;">
              © 2024 Sportifree. Tất cả quyền được bảo lưu.
            </p>
          </div>
        </div>
      `,
      text: `Chào mừng ${username} đến với Sportifree!\n\nCảm ơn bạn đã đăng ký tài khoản. Bắt đầu khám phá thế giới âm nhạc ngay!`
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent successfully to:', email);
    return true;
  } catch (error) {
    console.error('❌ Error sending welcome email:', error.message);
    return false;
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendWelcomeEmail
};





