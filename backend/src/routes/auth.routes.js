const express = require("express")
const router = express.Router()
const { signup, login, googleAuth, githubAuth, getMe } = require("../controllers/auth.controller")
const { authenticate } = require("../middlewares/auth.middleware")

router.post("/signup", signup)
router.post("/login", login)
router.post("/google", googleAuth)
router.post("/github", githubAuth)
router.get("/me", authenticate, getMe)

module.exports = router
