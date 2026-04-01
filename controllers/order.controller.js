const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const { formatResponse } = require('../utils/response');

// ====================== CHECKOUT ======================
const checkout = async (req, res) => {
    try {
        const { shippingAddress } = req.body;   // Expect shipping details from frontend
        const cart = await Cart.findOne({ user: req.user.id });

        if (!cart || cart.items.length === 0) {
            return res.status(400).json(
                formatResponse(false, null, 'Cart is empty')
            );
        }

        // Basic shipping validation
        if (!shippingAddress ||
            !shippingAddress.fullName || 
            !shippingAddress.phone || !shippingAddress.address || 
            !shippingAddress.city || 
            !shippingAddress.state) {
            return res.status(400).json(
                formatResponse(false, null, 'Shipping address is required')
            );
        }

        const line_items = cart.items.map(item => ({
            price_data: {
                currency: 'usd',
                product_data: {
                    name: item.name
                },
                unit_amount: Math.round(item.price * 100)   // Ensure integer
            },
            quantity: item.quantity
        }));

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items,
            mode: 'payment',
            success_url: 'http://localhost:8000/success',
            cancel_url: 'http://localhost:8000/cancel',
            metadata: {
                userId: req.user.id
            }
        });

        return res.json({ 
            success: true,
            url: session.url 
        });

    } catch (error) {
        console.error('Checkout error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error during checkout')
        );
    }
};

// ====================== GET USER ORDERS ======================
const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        return res.status(200).json(
            formatResponse(true, { orders }, 'User orders retrieved successfully')
        );
    } catch (error) {
        console.error('Get user orders error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while fetching user orders')
        );
    }
};

// ====================== GET ALL ORDERS (Admin) ======================
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'username email')
            .sort({ createdAt: -1 });

        return res.status(200).json(
            formatResponse(true, { orders }, 'All orders retrieved successfully')
        );
    } catch (error) {
        console.error('Get all orders error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error while fetching orders')
        );
    }
};

// ====================== STRIPE WEBHOOK ======================
const webhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        console.error('❌ Webhook signature failed:', error.message);
        return res.status(400).send(`Webhook Error: ${error.message}`);
    }

    console.log(`✅ Webhook event received: ${event.type}`);

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const userId = session.metadata?.userId;

        if (!userId) {
            console.warn('⚠️ No userId found in metadata');
            return res.status(200).json({ received: true });
        }

        try {
            const cart = await Cart.findOne({ user: userId });

            if (!cart || cart.items.length === 0) {
                console.warn(`⚠️ Cart empty for user ${userId}`);
                return res.status(200).json({ received: true });
            }

            // Create Order using the improved model
            const order = await Order.create({
                user: userId,
                items: cart.items,
                totalPrice: cart.totalPrice || 0,
                status: 'paid',
                shippingAddress: {
                    fullName: "Customer",           // You can improve this later by saving it in checkout
                    phone: "N/A",
                    address: "N/A",
                    city: "N/A",
                    state: "N/A",
                    country: "Nigeria"
                },
                paymentInfo: {
                    stripeSessionId: session.id,
                    paidAt: new Date()
                }
            });

            // Clear cart
            cart.items = [];
            cart.totalPrice = 0;
            await cart.save();

            console.log(`✅ Order created: ${order._id} for user ${userId}`);

        } catch (error) {
            console.error('❌ Failed to process order from webhook:', error.message);
        }
    }

    // Always acknowledge to Stripe
    return res.status(200).json({ received: true });
};

module.exports = {
    checkout,
    getUserOrders,
    getAllOrders,
    webhook
};