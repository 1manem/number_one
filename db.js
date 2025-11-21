const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

function init() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS stock (
      product_id INTEGER PRIMARY KEY,
      quantity INTEGER NOT NULL,
      FOREIGN KEY(product_id) REFERENCES products(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      total_price REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY(product_id) REFERENCES products(id)
    )`);

    // Seed products if empty
    db.get('SELECT COUNT(*) as cnt FROM products', (err, row) => {
      if (err) return console.error(err);
      if (row.cnt === 0) {
        const stmt = db.prepare('INSERT INTO products (id, name, price) VALUES (?, ?, ?)');
        for (let i = 1; i <= 10; i++) {
          stmt.run(i, `Product ${i}`, (10 + i));
        }
        stmt.finalize(() => {
          // seed stock
          const sstmt = db.prepare('INSERT INTO stock (product_id, quantity) VALUES (?, ?)');
          for (let i = 1; i <= 10; i++) {
            sstmt.run(i, 20); // default quantity
          }
          sstmt.finalize();
          console.log('Seeded products and stock');
        });
      }
    });
  });
}

module.exports = { db, init };
