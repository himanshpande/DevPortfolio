const express = require("express")
const router = express.Router()
const {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  getLikes,
  addComment,
  getComments,
} = require("../controllers/blog.controller")
const { authenticate } = require("../middlewares/auth.middleware")

// Public routes
router.get("/", getBlogs)
router.get("/:id", getBlog)

// Routes that can work with or without auth
router.get("/:id/likes", getLikes)
router.get("/:id/comments", getComments)

// Protected routes (require authentication)
router.post("/:id/like", authenticate, likeBlog)
router.post("/:id/comments", authenticate, addComment)

// Admin routes (require authentication and admin role)
router.post("/", authenticate, createBlog)
router.put("/:id", authenticate, updateBlog)
router.delete("/:id", authenticate, deleteBlog)

module.exports = router
