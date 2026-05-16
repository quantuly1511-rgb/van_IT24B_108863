const jwtHelper = require("../helpers/jwtHelper")

exports.protect = async (req, res, next) => {
    const token = req.cookies.token
    
    if (!token) {
        return res.redirect("/auth/login")
    }
    
    const decoded = jwtHelper.verifyToken(token)
    if (!decoded) {
        res.clearCookie("token")
        return res.redirect("/auth/login")
    }
    
    // Fetch full user logic
    const User = require("../models/User")
    const currentUser = await User.findById(decoded.id)
    if (!currentUser) {
        res.clearCookie("token")
        return res.redirect("/auth/login")
    }
    
    req.user = currentUser
    res.locals.user = currentUser
    next()
}
