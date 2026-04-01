const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    items: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        name: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        }
    }],

    totalPrice: {
        type: Number,
        required: true,
        min: 0
    },

    // Shipping Information (Very Important)
    shippingAddress: {
        fullName: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        country: { 
            type: String, 
            default: 'Nigeria' 
        },
        postalCode: String
    },

    // Payment Information
    paymentInfo: {
        stripeSessionId: String,
        paymentMethod: String,
        paidAt: Date
    },

    status: {
        type: String,
        enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'],
        default: 'pending',
        index: true
    },

    // For future use
    trackingNumber: String,
    notes: String

}, { 
    timestamps: true 
});

// Index for better query performance
OrderSchema.index({ user: 1, status: 1 });
OrderSchema.index({ createdAt: -1 });

const Order = mongoose.model('Order', OrderSchema);

module.exports = Order;