const mongoose = require("mongoose")

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error("❌ MONGO_URI is not defined in environment variables")
      console.error("Please create a .env file with MONGO_URI=your_mongodb_connection_string")
      process.exit(1)
    }
    await mongoose.connect(process.env.MONGO_URI)
    console.log("✅ MongoDB connected")
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message)
    // process.exit(1)
  }
}

module.exports = connectDB
