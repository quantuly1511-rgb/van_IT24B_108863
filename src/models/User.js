const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.join(__dirname, '../data/users.json');

class User {
    constructor(data) {
        this.username = data.username;
        this.password = data.password;
        this.name = data.name || data.username;
        this.email = data.email || "";
        this.avatar = data.avatar || "";
        this._id = Date.now().toString(36) + Math.random().toString(36).substr(2); // generate unique id
    }

    async save() {
        try {
            let fileData = await fs.readFile(DB_PATH, 'utf8');
            let users = JSON.parse(fileData);
            users.push({
                _id: this._id,
                username: this.username,
                password: this.password,
                name: this.name,
                email: this.email,
                avatar: this.avatar
            });
            await fs.writeFile(DB_PATH, JSON.stringify(users, null, 2), 'utf8');
            return this;
        } catch (error) {
            console.error("Error saving user:", error);
            throw error;
        }
    }

    static async findOne(query) {
        try {
            let fileData = await fs.readFile(DB_PATH, 'utf8');
            let users = JSON.parse(fileData);
            
            // Very simple mock for findOne
            const user = users.find(u => {
                let match = true;
                for (let key in query) {
                    if (u[key] !== query[key]) {
                        match = false;
                        break;
                    }
                }
                return match;
            });
            
            return user || null;
        } catch (error) {
            console.error("Error finding user:", error);
            return null;
        }
    }
    static async findById(id) {
        try {
            let fileData = await fs.readFile(DB_PATH, 'utf8');
            let users = JSON.parse(fileData);
            return users.find(u => u._id === id) || null;
        } catch (error) {
            console.error("Error finding user by ID:", error);
            return null;
        }
    }

    static async findByIdAndUpdate(id, data) {
        try {
            let fileData = await fs.readFile(DB_PATH, 'utf8');
            let users = JSON.parse(fileData);
            let index = users.findIndex(u => u._id === id);
            
            if (index === -1) return null;
            
            let user = users[index];
            if (data.name !== undefined) user.name = data.name;
            if (data.email !== undefined) user.email = data.email;
            if (data.avatar !== undefined) user.avatar = data.avatar;
            if (data.password !== undefined) user.password = data.password;
            
            users[index] = user;
            await fs.writeFile(DB_PATH, JSON.stringify(users, null, 2), 'utf8');
            return user;
        } catch (error) {
            console.error("Error updating user:", error);
            return null;
        }
    }
}

module.exports = User;