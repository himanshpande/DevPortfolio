const express = require("express")
const cors = require("cors")

const contactRoutes = require("./routes/contact.routes")
const authRoutes = require("./routes/auth.routes")
const blogRoutes = require("./routes/blog.routes")

const app = express()

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}

app.use(cors(corsOptions))
app.use(express.json())

app.get("/", (req, res) => {
  res.send("Backend is running 🚀")
})

app.use("/api/contact", contactRoutes)
app.use("/api/auth", authRoutes)
app.use("/api/blogs", blogRoutes)

module.exports = app
