const Product = require('../models/Product')
const { formatResponse} = require('../utils/response')

//add a product
const addProduct =async(req,res,next)=>{
    try {
        const newProduct = new Product(req.body)
        await newProduct.save()
        res.status(201).json({
            success: true,
            product: newProduct
        })
    } catch (error) {
        console.error('Get cart error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while adding product')
        )
    }
}

const getProducts = async (req,res,next) => {
    try {

        const page = Math.max(parseInt(req.query.page) || 1 ,1) 
        const limit = Math.min(parseInt(req.query.limit) || 10, 100)

        //calculate pages to skip
        const skip = (page - 1) * limit

//FiLTER, SORT, PAGINATION
        const query = {}
        if(req.query.category) query.category = req.query.category
        if(req.query.search) query.name = { $regex: req.query.search, $options: 'i' }
        if(req.query.minPrice) query.price = { $gte: parseFloat(req.query.minPrice) }
        if(req.query.maxPrice) query.price = { ...query.price, $lte: parseFloat(req.query.maxPrice) }

        //Parallel execution
        const [products, totalProducts] = await Promise.all([
            Product.find(query)
            .select('name price description category')
            .sort({ createdAt: -1 })
            .populate('category', 'name')
            .skip(skip)
            .limit(limit),

             Product.countDocuments(query)
        ])
    
        const totalPages = Math.ceil(totalProducts / limit)

        res.json({
            success: true,
            data: products,
            pagination: {
                totalProducts: totalProducts,
                totalPages: totalPages,
                currentPage: page,
                limit: limit,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
            }       
        }, 'Products retrieved successfully')
    } catch (error) {
        console.error('Get cart error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while fetching products')
        )
    } 
}

const getProductById = async(req,res,next)=>{
    try {
        const product = await Product.findById(req.params.id).populate('category')
        if(!product) return res.status(404).json({message: "Product not found"})

            res.json({
                success: true,
                product
            })
    } catch (error) {
        console.error('Get cart error:', error);
                return res.status(500).json(
                    formatResponse(false, null, 'Server error while fetching product')
                )
    }
}

const updateProduct = async (req,res,next) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body,{new: true})
        if(!updatedProduct) return res.status(404).json({message: 'Product not found'})
            res.json({
        success: true,
        product: updatedProduct
    })
    } catch (error) {
        console.error('Get cart error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while updating product')
        )
    }
}

const removeProduct = async (req,res,next) => {
    try {
        const deleteProduct = await Product.findByIdAndDelete(req.params.id)
        if(!deleteProduct) return res.status(404).json({message: 'Product not found'})
            res.json({
        success: true,
        message: 'Product removed'
        })
    } catch (error) {
        console.error('Get cart error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while removing product')
        )
    }
}

module.exports = {
    addProduct,
    getProducts,
    getProductById,
    updateProduct,
    removeProduct
}