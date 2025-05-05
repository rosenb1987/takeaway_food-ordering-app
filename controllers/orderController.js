const db = require('../config/db');

exports.placeOrder = (req, res) => {
    const { user_id, items, total_price } = req.body;

    if (!user_id || !items || items.length === 0 || !total_price) {
        return res.status(400).json({ error: "Invalid order data" });
    }

    // Insert into orders table
    db.query('INSERT INTO orders (user_id, total_price) VALUES (?, ?)', [user_id, total_price], (err, orderResult) => {
        if (err) {
            console.error("Order creation failed:", err);
            return res.status(500).json({ error: err.message });
        }

        const orderId = orderResult.insertId;
        const orderItems = items.map(item => [orderId, item.id, item.quantity]);

        db.query('INSERT INTO order_items (order_id, menu_item_id, quantity) VALUES ?', [orderItems], (err) => {
            if (err) {
                console.error("Failed to insert order items:", err);
                return res.status(500).json({ error: err.message });
            }

            res.json({ message: "Order placed successfully!", orderId });
        });
    });
};

// Get order status
exports.getOrderStatus = (req, res) => {
    const orderId = req.params.id;

    db.query('SELECT status FROM orders WHERE id = ?', [orderId], (err, result) => {
        if (err) {
            console.error("Order status retrieval failed:", err);
            return res.status(500).json({ error: err.message });
        }

        if (result.length === 0) {
            return res.status(404).json({ error: "Order not found" });
        }

        res.json(result[0]);
    });
};
