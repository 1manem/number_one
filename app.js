const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const fetch = require('node-fetch');
const { db, init } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

init();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Home -> admin
app.get('/', (req, res) => {
  res.redirect('/admin');
});

// Admin page: show products and form to create purchase
app.get('/admin', (req, res) => {
  db.all('SELECT p.id, p.name, p.price, s.quantity FROM products p JOIN stock s ON p.id = s.product_id', (err, rows) => {
    if (err) return res.status(500).send('DB error');
    res.render('admin', { products: rows });
  });
});

// Create purchase
app.post('/purchase', (req, res) => {
  const product_id = parseInt(req.body.product_id);
  const quantity = parseInt(req.body.quantity);
  if (!product_id || !quantity || quantity <= 0) return res.redirect('/admin');

  db.serialize(() => {
    db.get('SELECT price FROM products WHERE id = ?', [product_id], (err, prod) => {
      if (err || !prod) return res.status(400).send('Invalid product');
      const total = prod.price * quantity;

      // Check stock
      db.get('SELECT quantity FROM stock WHERE product_id = ?', [product_id], (err, srow) => {
        if (err) return res.status(500).send('DB error');
        if (!srow || srow.quantity < quantity) return res.status(400).send('Insufficient stock');

        // Insert purchase, decrement stock
        db.run('INSERT INTO purchases (product_id, quantity, total_price, status) VALUES (?, ?, ?, ?)', [product_id, quantity, total, 'PENDING'], function(err) {
          if (err) return res.status(500).send('DB error');
          db.run('UPDATE stock SET quantity = quantity - ? WHERE product_id = ?', [quantity, product_id], (err) => {
            if (err) return res.status(500).send('DB error');
            res.redirect('/purchases');
          });
        });
      });
    });
  });
});

// List purchases
app.get('/purchases', (req, res) => {
  db.all(`SELECT pu.id, pu.product_id, pu.quantity, pu.total_price, pu.status, pu.created_at, p.name
          FROM purchases pu JOIN products p ON pu.product_id = p.id ORDER BY pu.created_at DESC`, (err, rows) => {
    if (err) return res.status(500).send('DB error');
    res.render('purchases', { purchases: rows });
  });
});

// Cancel purchase (admin)
app.post('/purchase/:id/cancel', (req, res) => {
  const id = parseInt(req.params.id);
  if (!id) return res.redirect('/purchases');

  db.get('SELECT product_id, quantity, status FROM purchases WHERE id = ?', [id], (err, row) => {
    if (err || !row) return res.status(400).send('Invalid purchase');
    if (row.status === 'CANCELLED') return res.redirect('/purchases');

    db.serialize(() => {
      db.run('UPDATE purchases SET status = ? WHERE id = ?', ['CANCELLED', id], (err) => {
        if (err) return res.status(500).send('DB error');
        // restore stock
        db.run('UPDATE stock SET quantity = quantity + ? WHERE product_id = ?', [row.quantity, row.product_id], (err) => {
          if (err) return res.status(500).send('DB error');
          res.redirect('/purchases');
        });
      });
    });
  });
});

// Chat routes were moved to a separate repository: see ../number_one_chatbot

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
