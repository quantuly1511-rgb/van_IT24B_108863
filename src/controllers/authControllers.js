const authService = require("../services/authServices")
const jwtHelper = require("../helpers/jwtHelper")

exports.showLogin = (req,res)=>{
    res.render("auth/login")
}

exports.showRegister = (req,res)=>{
    res.render("auth/register")
}

exports.register = async(req,res)=>{
    try {
        await authService.register(req.body)
        res.redirect("/auth/login")
    } catch (err) {
        console.error(err)
        res.render("auth/register", { error: "Username already exists or invalid data" })
    }
}

exports.login = async(req,res)=>{
    try {
        const user = await authService.login(req.body)
        if(!user) {
            return res.render("auth/login", { error: "Invalid username or password" })
        }
        
        const token = jwtHelper.generateToken({ id: user._id, username: user.username })
        
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        })
        
        res.redirect("/notes")
    } catch (err) {
        console.error(err)
        res.render("auth/login", { error: "An error occurred during login" })
    }
}

exports.logout = (req, res) => {
    res.clearCookie("token")
    res.redirect("/auth/login")
}

exports.showProfile = (req, res) => {
    res.render("auth/profile", { user: req.user })
}

const User = require("../models/User")
exports.updateProfile = async (req, res) => {
    try {
        const { name, email, avatar } = req.body
        const updatedUser = await User.findByIdAndUpdate(req.user._id, { name, email, avatar })
        if (updatedUser) {
            req.flash("success", "Cập nhật hồ sơ thành công!")
        } else {
            req.flash("error", "Lỗi dữ liệu người dùng")
        }
        res.redirect("/auth/profile")
    } catch (err) {
        console.error(err)
        req.flash("error", "Không thể cập nhật hồ sơ")
        res.redirect("/auth/profile")
    }
}