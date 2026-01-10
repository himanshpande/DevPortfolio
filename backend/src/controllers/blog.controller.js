const Blog = require("../models/Blog")
const User = require("../models/User")

// Get all blogs
const getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 })
    res.status(200).json({
      success: true,
      blogs,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error fetching blogs",
    })
  }
}

// Get single blog
const getBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      })
    }
    res.status(200).json({
      success: true,
      blog,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error fetching blog",
    })
  }
}

// Create blog (Admin only)
const createBlog = async (req, res) => {
  try {
    const { title, fullTitle, author, category, readTime, thumbnail, content } = req.body

    // Validation
    if (!title || !fullTitle || !author || !category || !readTime || !thumbnail || !content) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      })
    }

    // Check if user is admin
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only admins can create blogs",
      })
    }

    const blog = await Blog.create({
      title,
      fullTitle,
      author,
      category,
      readTime: parseInt(readTime),
      thumbnail,
      content,
    })

    res.status(201).json({
      success: true,
      message: "Blog created successfully",
      blog,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error creating blog",
    })
  }
}

// Update blog (Admin only)
const updateBlog = async (req, res) => {
  try {
    const { title, fullTitle, author, category, readTime, thumbnail, content } = req.body

    // Check if user is admin
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only admins can update blogs",
      })
    }

    const blog = await Blog.findById(req.params.id)
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      })
    }

    // Update fields
    if (title) blog.title = title
    if (fullTitle) blog.fullTitle = fullTitle
    if (author) blog.author = author
    if (category) blog.category = category
    if (readTime) blog.readTime = parseInt(readTime)
    if (thumbnail) blog.thumbnail = thumbnail
    if (content) blog.content = content

    await blog.save()

    res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error updating blog",
    })
  }
}

// Delete blog (Admin only)
const deleteBlog = async (req, res) => {
  try {
    // Check if user is admin
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only admins can delete blogs",
      })
    }

    const blog = await Blog.findByIdAndDelete(req.params.id)
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      })
    }

    res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error deleting blog",
    })
  }
}

// Like/Unlike blog
const likeBlog = async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Please login to like blogs",
      })
    }

    const blog = await Blog.findById(req.params.id)
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      })
    }

    const existingLike = blog.likes.find(
      (like) => like.user.toString() === req.userId.toString()
    )

    if (existingLike) {
      // Unlike
      blog.likes = blog.likes.filter(
        (like) => like.user.toString() !== req.userId.toString()
      )
    } else {
      // Like
      blog.likes.push({ user: req.userId })
    }

    await blog.save()

    res.status(200).json({
      success: true,
      likes: blog.likes.length,
      liked: !existingLike,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error liking blog",
    })
  }
}

// Get likes for a blog
const getLikes = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      })
    }

    // Check if user is authenticated (userId might be set by optional auth middleware)
    const userId = req.userId || (req.user ? req.user._id : null)
    const liked = userId
      ? blog.likes.some((like) => like.user.toString() === userId.toString())
      : false

    res.status(200).json({
      success: true,
      count: blog.likes.length,
      liked,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error fetching likes",
    })
  }
}

// Add comment
const addComment = async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Please login to comment",
      })
    }

    const { text } = req.body
    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required",
      })
    }

    const blog = await Blog.findById(req.params.id)
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      })
    }

    // Get the user details
    const user = await User.findById(req.userId).select("name email")
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    blog.comments.push({
      user: req.userId,
      text: text.trim(),
    })

    await blog.save()

    // Get the last comment (the one we just added)
    const newComment = blog.comments[blog.comments.length - 1]

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment: {
        _id: newComment._id,
        text: newComment.text,
        createdAt: newComment.createdAt,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error adding comment",
    })
  }
}

// Get comments for a blog
const getComments = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate("comments.user", "name email")
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      })
    }

    const comments = blog.comments.map((comment) => ({
      _id: comment._id,
      text: comment.text,
      createdAt: comment.createdAt,
      user: {
        id: comment.user._id,
        name: comment.user.name,
        email: comment.user.email,
      },
    }))

    res.status(200).json({
      success: true,
      comments,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error fetching comments",
    })
  }
}

module.exports = {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  getLikes,
  addComment,
  getComments,
}
