const Category = require('../models/Category')
const {formatResponse} = require('../utils/response')

//crteat category
const addCategory = async (req,res,next) => {
    try {
       const {name} = req.body 
       const category = await Category.create({
        name
       })
       res.status(201).json(formatResponse(true, null, 'Category created successfully'))
    } catch (error) {
       console.error('Get cart error:', error);
               return res.status(500).json(
                   formatResponse(false, null, 'Server error while creating category')
               )
    }
    
}

const getCategories = async (req,res,next) => {
 
    try {
        const categories = await Category.find()
        return res.status(200).json(
            formatResponse(true, { categories }, 'Categories retrieved successfully')
        ) 
    } catch (error) {
        console.error('Get cart error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while fetching categories')
        )
    }
}

module.exports = {
    addCategory,
    getCategories
}