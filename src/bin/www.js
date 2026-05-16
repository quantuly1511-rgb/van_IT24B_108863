const app = require("../../app")

const PORT = process.env.PORT || 3000

const server = app.listen(PORT, () => {
    console.log(`\x1b[32m%s\x1b[0m`, `Server is running!`)
    console.log(`\x1b[36m%s\x1b[0m`, `Local: http://localhost:${PORT}`)
})

server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
        console.error(` Port ${PORT} is already in use. Please kill the other process or change the PORT.`)
        process.exit(1)
    } else {
        console.error(" Failed to start server:", err)
    }
})