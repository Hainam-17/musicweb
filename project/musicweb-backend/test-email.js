require('dotenv').config();
const { sendPasswordResetEmail } = require('./config/email');

console.log('Testing email configuration...');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '***' + process.env.EMAIL_PASSWORD.slice(-4) : 'Missing');

// Test gửi email
sendPasswordResetEmail('test@example.com', 'test-token-123')
  .then(result => {
    console.log('✅ Email test result:', result ? 'SUCCESS' : 'FAILED');
  })
  .catch(error => {
    console.error('❌ Email test error:', error.message);
  });