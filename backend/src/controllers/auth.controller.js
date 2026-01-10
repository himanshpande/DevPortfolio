const User = require("../models/User")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || "your-secret-key-change-in-production", {
    expiresIn: "30d",
  })
}

// Signup
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body

    console.log("Signup request:", { name, email, password: password ? "***" : "missing" })

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      })
    }

    // Validate email format
    const emailRegex = /^\S+@\S+\.\S+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      })
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      })
    }

    // Check if user already exists (case-insensitive)
    const existingUser = await User.findOne({ 
      email: email.toLowerCase().trim() 
    })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      })
    }

    // Hash password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    // Create user (normalize email)
    try {
      const normalizedEmail = email.toLowerCase().trim()
      
      // Set admin for specific user
      const isAdmin = normalizedEmail === "himanshu1234@gmail.com"
      
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        isAdmin: isAdmin,
      })

      console.log("User created successfully:", user._id, "isAdmin:", isAdmin)

      // Generate token
      const token = generateToken(user._id)

    // Remove password from response
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    }

      res.status(201).json({
        success: true,
        message: "User created successfully",
        token,
        user: userResponse,
      })
    } catch (createError) {
      console.error("Error creating user:", createError)
      throw createError
    }
  } catch (error) {
    console.error("Signup error:", error)
    // Handle duplicate email error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      })
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message)
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      })
    }

    res.status(500).json({
      success: false,
      message: error.message || "Error creating user",
    })
  }
}

// Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      })
    }

    // Find user (case-insensitive email)
    const normalizedEmail = email.toLowerCase().trim()
    const user = await User.findOne({ email: normalizedEmail })
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
    }

    // Set admin status for specific user
    if (normalizedEmail === "himanshu1234@gmail.com" && password === "8533839002") {
      if (!user.isAdmin) {
        user.isAdmin = true
        await user.save()
      }
    } else if (normalizedEmail === "8533839002") {
      // If email matches but password doesn't, don't grant admin
      user.isAdmin = false
      await user.save()
    }

    // Generate token
    const token = generateToken(user._id)

    // Remove password from response
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: userResponse,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error logging in",
    })
  }
}

// Google OAuth Login/Signup
const googleAuth = async (req, res) => {
  try {
    const { code, redirectUri, name, email, picture, googleId } = req.body

    // If code is provided, exchange it for access token
    if (code && redirectUri) {
      try {
        // Exchange code for access token
        const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            code: code,
            client_id: process.env.GOOGLE_CLIENT_ID,
            client_secret: process.env.GOOGLE_CLIENT_SECRET,
            redirect_uri: redirectUri,
            grant_type: "authorization_code",
          }),
        })

        const tokenData = await tokenResponse.json()

        if (tokenData.error) {
          return res.status(400).json({
            success: false,
            message: "Failed to exchange Google code",
          })
        }

        const accessToken = tokenData.access_token

        // Get user info from Google
        const userResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })

        const googleUser = await userResponse.json()

        // Find or create user
        let user = await User.findOne({
          $or: [{ email: googleUser.email || "" }, { googleId: googleUser.id }],
        })

        if (!user) {
          user = await User.create({
            name: googleUser.name || "Google User",
            email: googleUser.email,
            password: "",
            googleId: googleUser.id,
            profilePicture: googleUser.picture,
          })
        } else {
          if (!user.googleId) {
            user.googleId = googleUser.id
            if (googleUser.picture) user.profilePicture = googleUser.picture
            await user.save()
          }
        }

        const token = generateToken(user._id)
        const userResponseData = {
          id: user._id,
          name: user.name,
          email: user.email,
          isAdmin: user.isAdmin,
          profilePicture: user.profilePicture || googleUser.picture,
        }

        return res.status(200).json({
          success: true,
          message: "Google authentication successful",
          token,
          user: userResponseData,
        })
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: error.message || "Error with Google authentication",
        })
      }
    }

    // Direct user data (fallback)
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      })
    }

    // Find or create user
    let user = await User.findOne({ email })

    if (!user) {
      user = await User.create({
        name: name || "Google User",
        email,
        password: "",
        googleId: googleId,
        profilePicture: picture,
      })
    } else {
      if (!user.googleId && googleId) {
        user.googleId = googleId
        if (picture) user.profilePicture = picture
        await user.save()
      }
    }

    const token = generateToken(user._id)
    const userResponseData = {
      id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      profilePicture: user.profilePicture || picture,
    }

    res.status(200).json({
      success: true,
      message: "Google authentication successful",
      token,
      user: userResponseData,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error with Google authentication",
    })
  }
}

// GitHub OAuth Login/Signup
const githubAuth = async (req, res) => {
  try {
    const { code, name, email, avatar_url, githubId, username } = req.body

    // If code is provided, exchange it for access token
    if (code) {
      try {
        // Exchange code for access token
        const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            client_id: process.env.GITHUB_CLIENT_ID,
            client_secret: process.env.GITHUB_CLIENT_SECRET,
            code: code,
          }),
        })

        const tokenData = await tokenResponse.json()

        if (tokenData.error) {
          return res.status(400).json({
            success: false,
            message: "Failed to exchange GitHub code",
          })
        }

        const accessToken = tokenData.access_token

        // Get user info from GitHub
        const userResponse = await fetch("https://api.github.com/user", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
          },
        })

        const githubUser = await userResponse.json()

        // Get user email (might be private)
        let userEmail = githubUser.email
        if (!userEmail) {
          const emailResponse = await fetch("https://api.github.com/user/emails", {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: "application/vnd.github.v3+json",
            },
          })
          const emails = await emailResponse.json()
          userEmail = emails.find((e) => e.primary)?.email || emails[0]?.email
        }

        // Find or create user
        let user = await User.findOne({
          $or: [{ email: userEmail || "" }, { githubId: githubUser.id.toString() }],
        })

        if (!user) {
          user = await User.create({
            name: githubUser.name || githubUser.login,
            email: userEmail || `${githubUser.id}@github.local`,
            password: "",
            githubId: githubUser.id.toString(),
            profilePicture: githubUser.avatar_url,
          })
        } else {
          if (!user.githubId) {
            user.githubId = githubUser.id.toString()
            if (githubUser.avatar_url) user.profilePicture = githubUser.avatar_url
            if (!user.email && userEmail) user.email = userEmail
            await user.save()
          }
        }

        const token = generateToken(user._id)
        const userResponseData = {
          id: user._id,
          name: user.name,
          email: user.email,
          isAdmin: user.isAdmin,
          profilePicture: user.profilePicture || githubUser.avatar_url,
        }

        return res.status(200).json({
          success: true,
          message: "GitHub authentication successful",
          token,
          user: userResponseData,
        })
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: error.message || "Error with GitHub authentication",
        })
      }
    }

    // Direct user data (fallback)
    if (!email && !githubId) {
      return res.status(400).json({
        success: false,
        message: "Email or GitHub ID is required",
      })
    }

    // Find or create user
    let user = await User.findOne({
      $or: [{ email: email || "" }, { githubId: githubId }],
    })

    if (!user) {
      user = await User.create({
        name: name || username || "GitHub User",
        email: email || `${githubId}@github.local`,
        password: "",
        githubId: githubId,
        profilePicture: avatar_url,
      })
    } else {
      if (!user.githubId && githubId) {
        user.githubId = githubId
        if (avatar_url) user.profilePicture = avatar_url
        if (!user.email && email) user.email = email
        await user.save()
      }
    }

    const token = generateToken(user._id)
    const userResponseData = {
      id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      profilePicture: user.profilePicture || avatar_url,
    }

    res.status(200).json({
      success: true,
      message: "GitHub authentication successful",
      token,
      user: userResponseData,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error with GitHub authentication",
    })
  }
}

// Get current user
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password")
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      profilePicture: user.profilePicture,
    }

    res.status(200).json({
      success: true,
      user: userResponse,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error fetching user",
    })
  }
}

module.exports = { signup, login, googleAuth, githubAuth, getMe }
