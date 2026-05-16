const noteService = require("../services/noteServices")

exports.list = async(req,res)=>{
    try {
        const { q, color, category } = req.query
        const notes = await noteService.getNotes(req.user._id, q, color, category)
        res.render("notes/list", { 
            notes, 
            search: q || "", 
            selectedColor: color || "",
            selectedCategory: category || ""
        })
    } catch (err) {
        console.error(err)
        req.flash("error", "Lỗi tải ghi chú")
        res.redirect("/")
    }
}

exports.showCreate = (req,res)=>{
    res.render("notes/create")
}

exports.create = async(req,res)=>{
    try {
        const noteData = {
            ...req.body,
            userId: req.user._id
        }
        await noteService.createNote(noteData)
        req.flash("success", "Đã tạo ghi chú thành công!")
        res.redirect("/notes")
    } catch (err) {
        console.error(err)
        res.render("notes/create", { error: "Không thể tạo ghi chú" })
    }
}

exports.showEdit = async(req, res) => {
    try {
        const note = await noteService.getNoteById(req.params.id)
        if (!note || note.userId.toString() !== req.user._id) {
            req.flash("error", "Không tìm thấy ghi chú")
            return res.redirect("/notes")
        }
        res.render("notes/edit", { note })
    } catch (err) {
        console.error(err)
        res.redirect("/notes")
    }
}

exports.update = async(req, res) => {
    try {
        const note = await noteService.getNoteById(req.params.id)
        if (!note || note.userId.toString() !== req.user._id) {
            req.flash("error", "Không có quyền truy cập")
            return res.redirect("/notes")
        }
        
        await noteService.updateNote(req.params.id, req.body)
        req.flash("success", "Cập nhật ghi chú thành công!")
        res.redirect("/notes")
    } catch (err) {
        console.error(err)
        res.redirect("/notes")
    }
}

exports.delete = async(req, res) => {
    try {
        const note = await noteService.getNoteById(req.params.id)
        if (!note || note.userId.toString() !== req.user._id) {
            req.flash("error", "Không có quyền truy cập")
            return res.redirect("/notes")
        }
        
        await noteService.deleteNote(req.params.id)
        req.flash("success", "Đã xóa ghi chú khỏi bộ sưu tập")
        res.redirect("/notes")
    } catch (err) {
        console.error(err)
        res.redirect("/notes")
    }
}