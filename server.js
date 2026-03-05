// backend/server.js
require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const mysql = require("mysql");
const bcrypt = require("bcrypt");
const paypal = require("paypal-rest-sdk");

const app = express();

// -------------------- ENV --------------------
const PORT = Number(process.env.PORT || 5000);

const DB_HOST = process.env.DB_HOST || "localhost";
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_NAME = process.env.DB_NAME || "takeaway_db";

const PAYPAL_MODE = process.env.PAYPAL_MODE || "sandbox";
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || "";
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET || "";

// ----------------- MIDDLEWARE ----------------
app.use(cors());
app.use(express.json());

// ----------------- SERVE FRONTEND (fix Cannot GET /) -----------------
// This serves files from ../frontend (relative to backend folder)
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ---------------- MYSQL CONNECTION ----------------
const db = mysql.createConnection({
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
});

db.connect((err) => {
  if (err) console.error("❌ DB Connection Error:", err);
  else console.log("✅ Connected to MySQL");
});

// ---------------- PAYPAL SETUP ----------------
// Only configure PayPal if keys exist in .env
const paypalEnabled = Boolean(PAYPAL_CLIENT_ID && PAYPAL_CLIENT_SECRET);

if (paypalEnabled) {
  paypal.configure({
    mode: PAYPAL_MODE, // sandbox or live
    client_id: PAYPAL_CLIENT_ID,
    client_secret: PAYPAL_CLIENT_SECRET,
  });
  console.log("✅ PayPal configured");
} else {
  console.log("⚠️ PayPal NOT configured (missing PAYPAL_CLIENT_ID/SECRET in .env)");
}

// -------- MENU & TOPPINGS --------

// Get all menu items
app.get("/menu", (req, res) => {
  db.query("SELECT * FROM menu", (err, results) => {
    if (err) return res.status(500).json({ success: false });
    res.json(results);
  });
});

// Get toppings for a specific menu item
app.get("/menu/:id/toppings", (req, res) => {
  const menuId = req.params.id;
  const query = `
    SELECT t.id, t.name, t.price
    FROM menu_toppings mt
    JOIN toppings t ON mt.topping_id = t.id
    WHERE mt.menu_id = ?
  `;
  db.query(query, [menuId], (err, results) => {
    if (err) return res.status(500).json({ success: false });
    res.json(results);
  });
});

// ----------- USER AUTH & PROFILE -----------

// Register
app.post("/register", async (req, res) => {
  const { username, password, email, role = "User", first_name, last_name, phone, address } = req.body;
  if (!username || !password || !email || !first_name || !last_name || !phone || !address)
    return res.status(400).json({ success: false, message: "All fields required" });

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

// Login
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
          address: user.address,
        },
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid password" });
    }
  });
});

// Get user profile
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

// Update profile
app.put("/user/profile/update", (req, res) => {
  const { id, first_name, last_name, email, phone, address } = req.body;
  if (!id || !first_name || !last_name || !email || !phone || !address)
    return res.status(400).json({ success: false });

  const sql = `UPDATE users SET first_name=?, last_name=?, email=?, phone=?, address=? WHERE id=?`;
  db.query(sql, [first_name, last_name, email, phone, address, id], (err) => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true });
  });
});

// ------------------- Helper for recalculation -------------------
function recalcItemAndOrderTotals(orderItemId, callback) {
  db.query(`SELECT quantity, menu_id, order_id FROM order_items WHERE id = ?`, [orderItemId], (err, [item]) => {
    if (err || !item) return callback(err || new Error("Item not found"));

    db.query(`SELECT price FROM menu WHERE id = ?`, [item.menu_id], (err2, [menu]) => {
      if (err2 || !menu) return callback(err2 || new Error("Menu item not found"));

      db.query(
        `SELECT SUM(t.price) as toppings_total
         FROM order_item_toppings oit
         JOIN toppings t ON oit.topping_id = t.id
         WHERE oit.order_item_id = ?`,
        [orderItemId],
        (err3, [top]) => {
          if (err3) return callback(err3);

          const toppingsTotal = parseFloat(top.toppings_total) || 0;
          const basePrice = parseFloat(menu.price);
          const itemTotal = item.quantity * (basePrice + toppingsTotal);

          db.query(`UPDATE order_items SET price = ? WHERE id = ?`, [itemTotal, orderItemId], (err4) => {
            if (err4) return callback(err4);

            db.query(`SELECT SUM(price) as items_total FROM order_items WHERE order_id = ?`, [item.order_id], (err5, [sumRes]) => {
              if (err5) return callback(err5);

              const newOrderTotal = parseFloat(sumRes.items_total) || 0;
              db.query(`UPDATE orders SET total = ? WHERE id = ?`, [newOrderTotal, item.order_id], (err6) => callback(err6));
            });
          });
        }
      );
    });
  });
}

// ------------- ORDER PLACEMENT & TRACKING ----------------

// Place Order with toppings support
app.post("/place-order", (req, res) => {
  const { userId, order, total } = req.body;
  if (!order || !userId || !Array.isArray(order) || order.length === 0)
    return res.status(400).json({ success: false, message: "Order or user missing" });

  db.query("INSERT INTO orders (user_id, total, status) VALUES (?, ?, 'Ordered')", [userId, total], (err, orderResult) => {
    if (err) return res.status(500).json({ success: false });

    const orderId = orderResult.insertId;

    const itemQueries = order.map((item) => {
      return new Promise((resolve, reject) => {
        db.query("SELECT price FROM menu WHERE id = ?", [item.menuId], (err2, menuRes) => {
          if (err2 || !menuRes.length) return reject(err2 || new Error("Menu item not found"));
          const basePrice = parseFloat(menuRes[0].price);

          if (item.options && item.options.length > 0) {
            db.query(`SELECT SUM(price) as top_total FROM toppings WHERE id IN (?)`, [item.options], (err3, topRes) => {
              if (err3) return reject(err3);
              const toppingTotal = parseFloat(topRes[0].top_total) || 0;
              const itemTotal = item.quantity * (basePrice + toppingTotal);

              db.query(
                "INSERT INTO order_items (order_id, menu_id, quantity, price) VALUES (?, ?, ?, ?)",
                [orderId, item.menuId, item.quantity, itemTotal],
                (err4, itemResult) => {
                  if (err4) return reject(err4);
                  const orderItemId = itemResult.insertId;
                  const toppingsData = item.options.map((toppingId) => [orderItemId, toppingId]);

                  db.query("INSERT INTO order_item_toppings (order_item_id, topping_id) VALUES ?", [toppingsData], (err5) =>
                    err5 ? reject(err5) : resolve()
                  );
                }
              );
            });
          } else {
            const itemTotal = item.quantity * basePrice;
            db.query(
              "INSERT INTO order_items (order_id, menu_id, quantity, price) VALUES (?, ?, ?, ?)",
              [orderId, item.menuId, item.quantity, itemTotal],
              (err4) => (err4 ? reject(err4) : resolve())
            );
          }
        });
      });
    });

    Promise.all(itemQueries)
      .then(() => {
        db.query(`SELECT SUM(price) as items_total FROM order_items WHERE order_id = ?`, [orderId], (errSum, [sumRes]) => {
          const orderTotal = sumRes?.items_total ? parseFloat(sumRes.items_total) : 0;
          db.query("UPDATE orders SET total = ? WHERE id = ?", [orderTotal, orderId]);
          res.json({ success: true, orderId });
        });
      })
      .catch((e) => {
        console.error(e);
        res.status(500).json({ success: false });
      });
  });
});

// Get order status and items
app.get("/order-status/:id", (req, res) => {
  const orderId = req.params.id;

  const orderSql = `
    SELECT o.id, o.status, o.order_date, o.total, u.address, u.phone
    FROM orders o
    JOIN users u ON o.user_id = u.id
    WHERE o.id = ?
    LIMIT 1
  `;

  db.query(orderSql, [orderId], (err, orderResults) => {
    if (err || orderResults.length === 0) return res.json({ success: false, message: "Order not found" });

    const order = orderResults[0];

    const itemsSql = `
      SELECT 
        oi.id as order_item_id,
        m.name AS menu_name,
        oi.quantity,
        oi.price AS item_price,
        GROUP_CONCAT(CONCAT(t.name, ':', t.price)) AS toppings
      FROM order_items oi
      JOIN menu m ON oi.menu_id = m.id
      LEFT JOIN order_item_toppings oit ON oi.id = oit.order_item_id
      LEFT JOIN toppings t ON oit.topping_id = t.id
      WHERE oi.order_id = ?
      GROUP BY oi.id
    `;

    db.query(itemsSql, [orderId], (err2, itemResults) => {
      if (err2) return res.json({ success: false, message: "Items not found" });

      const items = itemResults.map((item) => {
        let toppingsArr = [];
        if (item.toppings) {
          toppingsArr = item.toppings
            .split(",")
            .filter(Boolean)
            .map((tstr) => {
              const [name, price] = tstr.split(":");
              return name ? { name, price: parseFloat(price) } : null;
            })
            .filter(Boolean);
        }

        return {
          menu_name: item.menu_name,
          quantity: item.quantity,
          item_price: item.item_price,
          toppings: toppingsArr,
        };
      });

      res.json({ success: true, order, items });
    });
  });
});

// ------------- ADMIN: ORDERS & TOPPINGS MANAGEMENT ----------------

app.get("/admin/orders", (req, res) => {
  const orderSql = `
    SELECT o.id, u.username, o.total, o.status, o.order_date
    FROM orders o
    JOIN users u ON o.user_id = u.id
    ORDER BY o.id DESC
  `;

  db.query(orderSql, async (err, orders) => {
    if (err) return res.status(500).json({ success: false });
    if (!orders.length) return res.json({ success: true, orders: [] });

    const getItemsForOrder = (orderId) =>
      new Promise((resolve, reject) => {
        const itemsSql = `
          SELECT 
            oi.id as order_item_id,
            m.name AS menu_name,
            oi.quantity,
            GROUP_CONCAT(t.name) AS toppings
          FROM order_items oi
          JOIN menu m ON oi.menu_id = m.id
          LEFT JOIN order_item_toppings oit ON oi.id = oit.order_item_id
          LEFT JOIN toppings t ON oit.topping_id = t.id
          WHERE oi.order_id = ?
          GROUP BY oi.id
        `;
        db.query(itemsSql, [orderId], (err2, itemsResults) => {
          if (err2) return reject(err2);
          resolve(
            itemsResults.map((it) => ({
              menu_name: it.menu_name,
              quantity: it.quantity,
              toppings: it.toppings ? it.toppings.split(",").filter(Boolean) : [],
            }))
          );
        });
      });

    try {
      const ordersWithItems = await Promise.all(
        orders.map(async (order) => ({
          ...order,
          items: await getItemsForOrder(order.id),
        }))
      );
      res.json({ success: true, orders: ordersWithItems });
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false });
    }
  });
});

app.get("/admin/toppings", (req, res) => {
  db.query("SELECT * FROM toppings", (err, results) => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true, toppings: results });
  });
});

app.get("/admin/order/:orderId/items", (req, res) => {
  const { orderId } = req.params;
  const sql = `
    SELECT oi.id AS order_item_id, m.name AS menu_name, oi.quantity,
           GROUP_CONCAT(t.id, ':', t.name, ':', t.price) AS toppings
    FROM order_items oi
    JOIN menu m ON oi.menu_id = m.id
    LEFT JOIN order_item_toppings oit ON oit.order_item_id = oi.id
    LEFT JOIN toppings t ON oit.topping_id = t.id
    WHERE oi.order_id = ?
    GROUP BY oi.id
  `;
  db.query(sql, [orderId], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "DB error" });

    const items = results.map((item) => ({
      order_item_id: item.order_item_id,
      menu_name: item.menu_name,
      quantity: item.quantity,
      toppings: item.toppings
        ? item.toppings.split(",").filter(Boolean).map((str) => {
            const [id, name, price] = str.split(":");
            return { id: Number(id), name, price: parseFloat(price) };
          })
        : [],
    }));

    res.json({ success: true, items });
  });
});

app.post("/admin/order-item/:itemId/toppings", (req, res) => {
  const { itemId } = req.params;
  const { toppingId } = req.body;
  if (!toppingId) return res.status(400).json({ success: false, message: "Missing toppingId" });

  db.query(
    "INSERT IGNORE INTO order_item_toppings (order_item_id, topping_id) VALUES (?, ?)",
    [itemId, toppingId],
    (err) => {
      if (err) return res.status(500).json({ success: false });
      recalcItemAndOrderTotals(itemId, (err2) => {
        if (err2) return res.status(500).json({ success: false });
        res.json({ success: true });
      });
    }
  );
});

app.delete("/admin/order-item/:itemId/toppings/:toppingId", (req, res) => {
  const { itemId, toppingId } = req.params;

  db.query("DELETE FROM order_item_toppings WHERE order_item_id = ? AND topping_id = ?", [itemId, toppingId], (err) => {
    if (err) return res.status(500).json({ success: false });
    recalcItemAndOrderTotals(itemId, (err2) => {
      if (err2) return res.status(500).json({ success: false });
      res.json({ success: true });
    });
  });
});

app.put("/admin/order-item/:itemId/quantity", (req, res) => {
  const { itemId } = req.params;
  const { quantity } = req.body;
  if (!itemId || !quantity || quantity < 1) return res.status(400).json({ success: false });

  db.query("UPDATE order_items SET quantity = ? WHERE id = ?", [quantity, itemId], (err) => {
    if (err) return res.status(500).json({ success: false });
    recalcItemAndOrderTotals(itemId, (err2) => {
      if (err2) return res.status(500).json({ success: false });
      res.json({ success: true });
    });
  });
});

app.put("/admin/update-status/:orderId", (req, res) => {
  const { status } = req.body;
  const { orderId } = req.params;
  const allowed = ["Ordered", "Preparing", "Ready for Pickup"];
  if (!allowed.includes(status)) return res.status(400).json({ success: false });

  db.query("UPDATE orders SET status = ? WHERE id = ?", [status, orderId], (err) => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true });
  });
});

app.delete("/admin/delete-order/:orderId", (req, res) => {
  db.query("DELETE FROM orders WHERE id = ?", [req.params.orderId], (err) => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true });
  });
});

// -------- USER: Order History (summary) ----------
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

// -------- USER: Order History (detailed, with toppings) ----------
app.get("/order-history/:userId", (req, res) => {
  const { userId } = req.params;
  const orderSql = `
    SELECT o.id, o.total, o.status, o.order_date, u.address, u.phone
    FROM orders o
    JOIN users u ON o.user_id = u.id
    WHERE o.user_id = ?
    ORDER BY o.order_date DESC
  `;

  db.query(orderSql, [userId], async (err, orders) => {
    if (err) return res.status(500).json({ success: false });
    if (!orders.length) return res.json({ success: true, orders: [] });

    const getItemsForOrder = (orderId) =>
      new Promise((resolve, reject) => {
        const itemsSql = `
          SELECT 
            oi.id as order_item_id,
            m.name AS menu_name,
            oi.quantity,
            oi.price AS item_price,
            GROUP_CONCAT(CONCAT(t.name, ':', t.price)) AS toppings
          FROM order_items oi
          JOIN menu m ON oi.menu_id = m.id
          LEFT JOIN order_item_toppings oit ON oi.id = oit.order_item_id
          LEFT JOIN toppings t ON oit.topping_id = t.id
          WHERE oi.order_id = ?
          GROUP BY oi.id
        `;
        db.query(itemsSql, [orderId], (err2, itemsResults) => {
          if (err2) return reject(err2);

          resolve(
            itemsResults.map((item) => {
              let toppingsArr = [];
              if (item.toppings) {
                toppingsArr = item.toppings
                  .split(",")
                  .filter(Boolean)
                  .map((tstr) => {
                    const [name, price] = tstr.split(":");
                    return name ? { name, price: parseFloat(price) } : null;
                  })
                  .filter(Boolean);
              }
              return {
                menu_name: item.menu_name,
                quantity: item.quantity,
                item_price: item.item_price,
                toppings: toppingsArr,
              };
            })
          );
        });
      });

    try {
      const ordersWithItems = await Promise.all(
        orders.map(async (order) => ({
          ...order,
          items: await getItemsForOrder(order.id),
        }))
      );
      res.json({ success: true, orders: ordersWithItems });
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false });
    }
  });
});

// ----------- PAYPAL API (REST SDK) -----------
app.post("/pay", (req, res) => {
  if (!paypalEnabled) {
    return res.status(501).json({
      error: "PayPal is not configured. Add PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET to backend/.env",
    });
  }

  const { total } = req.body;
  if (!total || total <= 0) return res.status(400).json({ error: "Invalid total" });

  const payment = {
    intent: "sale",
    payer: { payment_method: "paypal" },
    redirect_urls: {
      return_url: `http://localhost:${PORT}/success`,
      cancel_url: `http://localhost:${PORT}/cancel`,
    },
    transactions: [
      {
        amount: { currency: "GBP", total: Number(total).toFixed(2) },
        description: "Takeaway Order",
      },
    ],
  };

  paypal.payment.create(payment, (err, paymentRes) => {
    if (err) return res.status(500).json({ error: "Payment error" });
    const approvalUrl = paymentRes.links.find((link) => link.rel === "approval_url")?.href;
    res.json({ approval_url: approvalUrl });
  });
});

app.get("/success", (req, res) => {
  if (!paypalEnabled) return res.status(501).send("PayPal not configured");

  const execute_payment_json = { payer_id: req.query.PayerID };
  paypal.payment.execute(req.query.paymentId, execute_payment_json, (err) => {
    if (err) return res.status(500).send("❌ Payment execution failed");
    res.send("✅ Payment successful!");
  });
});

app.get("/cancel", (req, res) => res.send("❌ Payment was canceled."));

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});