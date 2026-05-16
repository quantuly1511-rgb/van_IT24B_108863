const Note = require("../models/Note")

exports.createNote = async(data)=>{
    const note = new Note(data)
    return note.save()
}

exports.getNotes = async(userId, search = "", color = "", category = "") => {
    let query = { userId }
    
    if (color) {
        query.color = color
    }
    
    if (category) {
        query.category = category
    }

    if (search) {
        query.$or = [
            { title: { $regex: search, $options: "i" } },
            { content: { $regex: search, $options: "i" } }
        ]
    }
    
    return Note.find(query).sort({ createdAt: -1 })
}

exports.getNoteById = async(id) => {
    return Note.findById(id)
}

exports.updateNote = async(id, data) => {
    return Note.findByIdAndUpdate(id, data, { new: true })
}

exports.deleteNote = async(id) => {
    return Note.findByIdAndDelete(id)
}