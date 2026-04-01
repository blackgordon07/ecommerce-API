const mongoose = require('mongoose')

const ProductSchema = mongoose.Schema({
    name:{
        type: String,
        required: [true, 'Product name is required'],
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    price: {
        type: Number,
        required: [true, 'Product price is required']
    },
    category:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    image:{
        type: String,
        default:''
    },
    inStock:{
        type: Boolean,
        default: true
    }
},{timestamp: true})

const Product = mongoose.model('Product', ProductSchema)
module.exports = Product