const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { formatResponse } = require('../utils/response');

// ====================== ADD TO CART ======================
const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json(formatResponse(false, null, 'Product not found'));
        }

        let cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            cart = await Cart.create({
                user: req.user.id,
                items: [{
                    product: product._id,
                    name: product.name,
                    price: product.price,
                    image: product.image || '',
                    quantity
                }],
                totalPrice: product.price * quantity
            });
        } else {
            const existingIndex = cart.items.findIndex(
                item => item.product.toString() === productId
            )

            if (existingIndex > -1) {
                cart.items[existingIndex].quantity += quantity;
            } else {
                cart.items.push({
                    product: product._id,
                    name: product.name,
                    price: product.price,
                    image: product.image || '',
                    quantity
                });
            }

            cart.totalPrice = cart.items.reduce((total, item) => {
                return total + (item.price * item.quantity);
            }, 0);
        }

        await cart.save();

        const cartObj = cart.toObject();
        if (cartObj.totalprice !== undefined) delete cartObj.totalprice;

        return res.status(200).json(
            formatResponse(true, { cart: cartObj }, 'Item added to cart successfully')
        );

    } catch (error) {
        console.error('Add to cart error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while adding to cart')
        );
    }
};

// ====================== GET CART ======================
const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            return res.status(200).json(
                formatResponse(true, { items: [], totalPrice: 0 }, 'Cart is empty')
            );
        }

        const cartObj = cart.toObject();
        if (cartObj.totalprice !== undefined) {
            delete cartObj.totalprice;
        }

        return res.status(200).json(
            formatResponse(true, { cart: cartObj }, 'Cart retrieved successfully')
        );

    } catch (error) {
        console.error('Get cart error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while fetching cart')
        );
    }
};

// ====================== REMOVE FROM CART - FIXED ======================
const removeFromCart = async (req, res) => {
    try {
        const productId = req.params.id;
        const { quantity: removeQuantity } = req.body || {};

        const cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            return res.status(404).json(formatResponse(false, null, 'Cart not found'));
        }

        const itemIndex = cart.items.findIndex(
            item => item.product && item.product.toString() === productId
        );

        if (itemIndex === -1) {
            return res.status(404).json(formatResponse(false, null, 'Item not found in cart'));
        }

        const currentItem = cart.items[itemIndex]

        // ================== FIXED REMOVE LOGIC ==================
        if (removeQuantity && removeQuantity > 0) {
            // Partial remove
            if (removeQuantity >= currentItem.quantity) {
                // Remove entire item
                cart.items.splice(itemIndex, 1);
            } else {
                // Reduce quantity
                currentItem.quantity -= removeQuantity;
            }
        } else {
            // Full remove (no quantity sent)
            cart.items.splice(itemIndex, 1);
        }

        // Recalculate total
        cart.totalPrice = cart.items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);

        await cart.save();

        const message = (removeQuantity && removeQuantity > 0)
            ? `Removed ${removeQuantity} unit(s) from cart`
            : 'Item removed from cart successfully';

        // Clean response
        const cartObj = cart.toObject();
        if (cartObj.totalprice !== undefined) delete cartObj.totalprice;

        return res.status(200).json(
            formatResponse(true, { cart: cartObj }, message)
        );

    } catch (error) {
        console.error('Remove from cart error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while removing item')
        );
    }
};

module.exports = {
    addToCart,
    getCart,
    removeFromCart
};