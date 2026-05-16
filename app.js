require("dotenv").config()

const express = require("express")
const mongoose = require("mongoose")
const morgan = require("morgan")
const cookieParser = require("cookie-parser")
const path = require("path")
const expressLayouts = require("express-ejs-layouts")
const session = require("express-session")
const flash = require("connect-flash")

const authRoutes = require("./src/routes/authRoutes")
const noteRoutes = require("./src/routes/noteRoutes")

const app = express()

// Database connection removed - using local JSON file storage instead

// View engine setup
app.use(expressLayouts)
app.set("layout", "layouts/main")
app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "src/views"))

// Session and Flash
app.use(session({
    secret: process.env.SESSION_SECRET || "ladysecret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
}))
app.use(flash())

// Global variables for views
app.use((req, res, next) => {
    res.locals.success = req.flash("success")
    res.locals.error = req.flash("error")
    res.locals.user = req.user || null
    next()
})

// Middlewares
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(morgan("dev"))
app.use(cookieParser())
app.use(express.static(path.join(__dirname, "src/public")))

// Routes
app.use("/auth", authRoutes)
app.use("/notes", noteRoutes)

app.get("/", (req, res) => {
    res.redirect("/auth/login")
})

// Error handling for 404
app.use((req, res) => {
    res.status(404).render("error", { message: "Page not found" })
})

module.exports = app