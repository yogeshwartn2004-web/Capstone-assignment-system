const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);

    // Provide actionable hints for SRV / ECONNREFUSED issues
    if (error.message && error.message.includes('querySrv')) {
      console.error('It looks like Mongoose tried an SRV lookup and the DNS query was refused.');
      console.error('- Check your `MONGO_URI` in the .env file — if it uses `mongodb+srv://` try switching to the standard connection string or verify DNS/Network access.');
      console.error('- If you are behind a corporate firewall or offline, SRV lookups may fail. Try using the long form connection string (no +srv) from Atlas connection instructions.');
    }

    // In production we still want to stop the process; in development allow nodemon to keep running so you can fix .env
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    } else {
      console.error('Development mode: leaving process running so you can fix `MONGO_URI` and save changes.');
    }
  }
};

module.exports = connectDB;   // YE LINE HONA CHAHIYE