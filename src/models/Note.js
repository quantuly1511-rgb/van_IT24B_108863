const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.join(__dirname, '../data/notes.json');

class Note {
    constructor(data) {
        this.title = data.title;
        this.content = data.content;
        this.color = data.color || 'pink';
        this.category = data.category || 'Personal';
        this.userId = data.userId;
        this._id = Date.now().toString(36) + Math.random().toString(36).substr(2);
        this.createdAt = new Date().toISOString();
        this.updatedAt = this.createdAt;
    }

    async save() {
        let fileData = await fs.readFile(DB_PATH, 'utf8');
        let notes = JSON.parse(fileData);
        const noteData = {
            _id: this._id,
            title: this.title,
            content: this.content,
            color: this.color,
            category: this.category,
            userId: this.userId.toString(), // Support logic where userId might be passed as an object
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
        notes.push(noteData);
        await fs.writeFile(DB_PATH, JSON.stringify(notes, null, 2), 'utf8');
        return noteData;
    }

    static find(query) {
        return {
            sort: async function(sortOptions) {
                let fileData = await fs.readFile(DB_PATH, 'utf8');
                let notes = JSON.parse(fileData);
                
                // Filter
                let filtered = notes.filter(note => {
                    let match = true;
                    if (query.userId && note.userId !== query.userId.toString()) {
                        match = false;
                    }
                    if (query.color && note.color !== query.color) {
                        match = false;
                    }
                    if (query.category && note.category !== query.category) {
                        match = false;
                    }
                    if (query.$or) {
                        let orMatch = false;
                        for (let cond of query.$or) {
                            if (cond.title && cond.title.$regex) {
                                let regex = new RegExp(cond.title.$regex, cond.title.$options || '');
                                if (regex.test(note.title)) orMatch = true;
                            }
                            if (cond.content && cond.content.$regex) {
                                let regex = new RegExp(cond.content.$regex, cond.content.$options || '');
                                if (regex.test(note.content)) orMatch = true;
                            }
                        }
                        if (!orMatch) match = false;
                    }
                    return match;
                });
                
                // Sort
                if (sortOptions && sortOptions.createdAt !== undefined) {
                    filtered.sort((a, b) => {
                        let dateA = new Date(a.createdAt).getTime();
                        let dateB = new Date(b.createdAt).getTime();
                        return sortOptions.createdAt === -1 ? dateB - dateA : dateA - dateB;
                    });
                }
                
                return filtered;
            }
        };
    }

    static async findById(id) {
        let fileData = await fs.readFile(DB_PATH, 'utf8');
        let notes = JSON.parse(fileData);
        return notes.find(n => n._id === id) || null;
    }

    static async findByIdAndUpdate(id, data, options) {
        let fileData = await fs.readFile(DB_PATH, 'utf8');
        let notes = JSON.parse(fileData);
        let index = notes.findIndex(n => n._id === id);
        
        if (index === -1) return null;
        
        let note = notes[index];
        // Apply updates
        if (data.title !== undefined) note.title = data.title;
        if (data.content !== undefined) note.content = data.content;
        if (data.color !== undefined) note.color = data.color;
        if (data.category !== undefined) note.category = data.category;
        note.updatedAt = new Date().toISOString();
        
        notes[index] = note;
        await fs.writeFile(DB_PATH, JSON.stringify(notes, null, 2), 'utf8');
        return note;
    }

    static async findByIdAndDelete(id) {
        let fileData = await fs.readFile(DB_PATH, 'utf8');
        let notes = JSON.parse(fileData);
        let index = notes.findIndex(n => n._id === id);
        
        if (index === -1) return null;
        
        let deleted = notes.splice(index, 1)[0];
        await fs.writeFile(DB_PATH, JSON.stringify(notes, null, 2), 'utf8');
        return deleted;
    }
}

module.exports = Note;