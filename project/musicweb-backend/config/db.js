const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Validate MongoDB connection string
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    // Security: Validate MongoDB URI format
    if (!process.env.MONGO_URI.startsWith('mongodb://') && 
        !process.env.MONGO_URI.startsWith('mongodb+srv://')) {
      throw new Error('Invalid MongoDB URI format');
    }

    const connectionOptions = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      
      // ✅ SECURITY OPTIONS
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      maxPoolSize: 10, // Limit connection pool size
      minPoolSize: 1,
      maxIdleTimeMS: 30000, // Close idle connections after 30s
      
      // ✅ MONITORING & RETRY OPTIONS
      retryWrites: true,
      retryReads: true,
    };

    console.log('🔗 Attempting MongoDB connection...');
    
    const conn = await mongoose.connect(process.env.MONGO_URI, connectionOptions);
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database Name: ${conn.connection.name}`);
    
    // Event listeners for connection monitoring
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    // Graceful shutdown handling
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        console.log('✅ MongoDB connection closed through app termination');
        process.exit(0);
      } catch (err) {
        console.error('❌ Error closing MongoDB connection:', err);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error('❌ MongoDB connection failed:');
    console.error('   Error:', error.message);
    
    // Security: Don't expose full connection string in logs
    if (process.env.MONGO_URI) {
      const maskedURI = process.env.MONGO_URI.replace(
        /(mongodb(\+srv)?:\/\/)([^:]+):([^@]+)@/,
        '$1***:***@'
      );
      console.error('   Connection URI:', maskedURI);
    }
    
    process.exit(1);
  }
};

module.exports = connectDB;