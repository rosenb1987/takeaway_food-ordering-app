const express = require("express");
const cors = require("cors");
const mysql = require("mysql");
const bcrypt = require("bcrypt");
const paypal = require("paypal-rest-sdk");

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

//  MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "poko1987",
  database: "takeaway_db"
});

db.connect(err => {
  if (err) console.error("❌ DB Connection Error:", err);
  else console.log("✅ Connected to MySQL");
});

//  PayPal Setup
paypal.configure({
  mode: "sandbox",
  client_id: "ASbBgdDzRBsMAUL9o1Bd0S-0UYyUasaOlY_sND7e0A3sAt7odXff1haD7H58fXZAF_SrT6bHV33zwdr3",
  client_secret: "ELvioBTfyp5jTEm73ZUBSJGN2y-4zNzHskLoU0xgjrtQph80ujyEM6iS0tTlmvv-iuKcOWrjn9JB9EjE"
});

//  Fetch Menu
app.get("/menu", (req, res) => {
  db.query("SELECT * FROM menu", (err, results) => {
    if (err) return res.status(500).json({ success: false });
    res.json(results);
  });
});

//  Register
app.post("/register", async (req, res) => {
  const { username, password, email, role = "User", first_name, last_name, phone, address } = req.body;
  if (!username || !password || !email || !first_name || !last_name || !phone || !address) {
    return res.status(400).json({ success: false, message: "All fields required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = `
      INSERT INTO users (username, password, email, role, first_name, last_name, phone, address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [username, hashedPassword, email, role, first_name, last_name, phone, address];

    db.query(sql, values, (err) => {
      if (err) {
        console.error("❌ Registration error:", err);
        return res.status(500).json({ success: false, message: "Username or email already exists" });
      }
      res.json({ success: true, message: "User registered" });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

//  Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ success: false, message: "Missing fields" });

  db.query("SELECT * FROM users WHERE username = ?", [username], async (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "Server error" });
    if (results.length === 0) return res.status(401).json({ success: false, message: "Invalid username" });

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);

    if (match) {
      res.json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          phone: user.phone,
          address: user.address
        }
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid password" });
    }
  });
});

//  Get User Profile
app.get("/user/profile/:userId", (req, res) => {
  const { userId } = req.params;
  db.query(
    "SELECT id, username, email, role, first_name, last_name, phone, address FROM users WHERE id = ?",
    [userId],
    (err, results) => {
      if (err || results.length === 0) return res.status(500).json({ success: false });
      res.json({ success: true, user: results[0] });
    }
  );
});

//  Update User Profile
app.put("/user/profile/update", (req, res) => {
  const { id, first_name, last_name, email, phone, address } = req.body;
  if (!id || !first_name || !last_name || !email || !phone || !address)
    return res.status(400).json({ success: false, message: "Missing fields" });

  const sql = `UPDATE users SET first_name=?, last_name=?, email=?, phone=?, address=? WHERE id=?`;
  const values = [first_name, last_name, email, phone, address, id];

  db.query(sql, values, (err) => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true });
  });
});

//  User Order History
app.get("/user/orders/:userId", (req, res) => {
  const { userId } = req.params;
  const query = `
    SELECT orders.id AS order_id, orders.total, orders.status, orders.order_date,
           u.address, u.phone,
           GROUP_CONCAT(CONCAT(menu.name, ' x', order_items.quantity) SEPARATOR ', ') AS items
    FROM orders
    JOIN users u ON orders.user_id = u.id
    JOIN order_items ON orders.id = order_items.order_id
    JOIN menu ON order_items.menu_id = menu.id
    WHERE orders.user_id = ?
    GROUP BY orders.id
    ORDER BY orders.order_date DESC
  `;
  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true, orders: results });
  });
});

//  Admin View Orders
app.get("/admin/orders", (req, res) => {
  const sql = `
    SELECT orders.id, users.username, orders.total, orders.status, orders.order_date,
    GROUP_CONCAT(CONCAT(menu.name, ' x', order_items.quantity) SEPARATOR ', ') AS items
    FROM orders
    JOIN users ON orders.user_id = users.id
    JOIN order_items ON orders.id = order_items.order_id
    JOIN menu ON order_items.menu_id = menu.id
    GROUP BY orders.id
    ORDER BY orders.id DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true, orders: results });
  });
});

//  Admin Update Order
app.put("/admin/update-status/:orderId", (req, res) => {
  const { status } = req.body;
  const { orderId } = req.params;
  const allowed = ["Ordered", "Preparing", "Ready for Pickup"];
  if (!allowed.includes(status)) return res.status(400).json({ success: false });

  db.query("UPDATE orders SET status = ? WHERE id = ?", [status, orderId], err => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true });
  });
});

//  Admin Delete Order
app.delete("/admin/delete-order/:orderId", (req, res) => {
  db.query("DELETE FROM orders WHERE id = ?", [req.params.orderId], err => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true });
  });
});

//  Place Order
app.post("/place-order", (req, res) => {
  const { order, user_id } = req.body;
  if (!order || !user_id) return res.status(400).json({ success: false });

  const total = order.reduce((sum, item) => sum + item.price * item.quantity, 0);
  db.query("INSERT INTO orders (user_id, total, status) VALUES (?, ?, 'Ordered')", [user_id, total], (err, result) => {
    if (err) return res.status(500).json({ success: false });

    const orderId = result.insertId;
    const items = order.map(item => [orderId, item.id, item.quantity, item.price]);
    db.query("INSERT INTO order_items (order_id, menu_id, quantity, price) VALUES ?", [items], err2 => {
      if (err2) return res.status(500).json({ success: false });
      res.json({ success: true, orderId });
    });
  });
});

//  PayPal Payment
app.post("/pay", (req, res) => {
  const { total } = req.body;
  if (!total || total <= 0) return res.status(400).json({ error: "Invalid total" });

  const payment = {
    intent: "sale",
    payer: { payment_method: "paypal" },
    redirect_urls: {
      return_url: "http://localhost:5000/success",
      cancel_url: "http://localhost:5000/cancel"
    },
    transactions: [{
      amount: { currency: "GBP", total: total.toFixed(2) },
      description: "Takeaway Order"
    }]
  };

  paypal.payment.create(payment, (err, payment) => {
    if (err) return res.status(500).json({ error: "Payment error" });
    const approvalUrl = payment.links.find(link => link.rel === "approval_url")?.href;
    res.json({ approval_url: approvalUrl });
  });
});

//  PayPal Success
app.get("/success", (req, res) => {
  const execute_payment_json = { payer_id: req.query.PayerID };
  paypal.payment.execute(req.query.paymentId, execute_payment_json, (err, payment) => {
    if (err) return res.status(500).send("❌ Payment execution failed");
    res.send("✅ Payment successful!");
  });
});

//  Cancel Payment
app.get("/cancel", (req, res) => res.send("❌ Payment was canceled."));

//  Start Server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
