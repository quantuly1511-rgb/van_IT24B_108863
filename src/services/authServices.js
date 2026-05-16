const User = require("../models/User")
const bcrypt = require("bcrypt")

exports.register = async(data)=>{
    const hash = await bcrypt.hash(data.password, 10)
    const user = new User({
        username: data.username,
        password: hash
    })
    return user.save()
}

exports.login = async(data)=>{
    const user = await User.findOne({username: data.username})
    if(!user) return null
    
    const isMatch = await bcrypt.compare(data.password, user.password)
    if(!isMatch) return null
    
    return user
}