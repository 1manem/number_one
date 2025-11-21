# Copilot / AI contributor instructions (project-specific)

- Big picture: This is a single-process Express app (entry: `app.js`) using server-rendered EJS views in `views/`. Data is persisted in SQLite via `db.js` (`database.sqlite` file in project root). No ORM is used — raw SQL via `sqlite3`.

- Key files:

  - `app.js` — main Express app and routes (admin `/admin`, purchases `/purchases`, chat `/chat`, API `/api/chat`).
  - `db.js` — DB init and seed for `products`, `stock`, and `purchases` tables.
  - `views/*.ejs` — server-rendered pages (layout, admin, purchases, chatbot).
  - `public/` — static assets (styles).

- Data model and conventions (discoverable):

  - `products(id, name, price)` — seeded with 10 products (IDs 1..10).
  - `stock(product_id, quantity)` — single row per product; stock adjustments happen on purchases and cancellations.
  - `purchases(id, product_id, quantity, total_price, status, created_at)` — status values: `PENDING` and `CANCELLED`.
  - Updates use SQL statements in `app.js`. When creating a purchase we check stock, insert purchase with `PENDING`, then decrement stock. Cancel updates `status` to `CANCELLED` and increments stock.

- Patterns & style to follow when editing:

  - Keep logic in `app.js` for this small app; if adding complexity, extract route handlers into `routes/` and DB helpers into a `models/` file.
  - Use parameterized SQL (`?` placeholders) to avoid injection.
  - Keep view files simple; pass only necessary data to EJS templates.

- AI/chat integration:

  - Chat functionality has been extracted to a standalone repo at `../number_one_chatbot`.
  - If you need to modify AI providers or add new integrations (Ollama, Gemini, etc.), work in `number_one_chatbot/app.js` or create `number_one_chatbot/services/ai.js` to centralize provider logic.

- How to test changes quickly:

  - Run `npm install` and `npm start` (or `npm run dev` for nodemon). Visit `/admin` to make purchases and `/purchases` to cancel.
  - DB is `database.sqlite` — you can inspect it with any SQLite client.

- Small examples for quick edits:

  - Add a product price update endpoint: update `products` table with `UPDATE products SET price = ? WHERE id = ?`.
  - Add a new chat provider: create `services/ai.js` that exports a `sendMessage(text)` and call it from `/api/chat`.

- Common pitfalls noticed in this codebase:
  - Operations that should be atomic (insert purchase + update stock) are done sequentially; for heavy use convert to transactions.
  - Views assume `stock` rows exist for every product; if adding products programmatically, ensure you insert a `stock` row too.

If something above is unclear or you want more examples (e.g., migration to Postgres, adding authentication, or implementing API tests), tell me which area to expand and I'll update this file.
