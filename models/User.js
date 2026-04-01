const mongoose = require('mongoose')
const bcrypt = require('bcrypt')

const UserSchema = mongoose.Schema({
    username:{
        type: String,
        required: [true, "Username is required"],
        unique:[true, "Username already exists"],
        index: true,
        lowercase: true,
        trim: true,
        set: value =>{
            if(value) return value.replace(/\s/g, '')
                return value
        }
    },
    email:{ type: String ,
        required:[true, "Email is required"],
        unique: [true, "Email already exists"],
        lowercase: true,
        trim: true,
        index: true
    },
    password:{type: String ,
        required: [true, 'Password is requred'],
        trim : true,
        minLength: [8, "Enter at least 8 characters"]
    },
    isAdmin:{type: Boolean, default: false}
}, {timestamps: true})

UserSchema.pre('save', async function(next){
    if(!this.isModified('password')) return next()
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    next()
})

UserSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password)
}

const User = mongoose.model('User', UserSchema)
module.exports= User