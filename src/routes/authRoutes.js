const express = require("express")
const router = express.Router()

const controller = require("../controllers/authControllers")

const { protect } = require("../middleware/authMiddleware")

router.get("/login",controller.showLogin)

router.get("/register",controller.showRegister)

router.post("/register",controller.register)

router.post("/login",controller.login)

router.get("/logout",controller.logout)

router.get("/profile", protect, controller.showProfile)
router.post("/profile", protect, controller.updateProfile)

module.exports = router