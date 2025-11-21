# Simple Admin + Chatbot

This project is a small demo showing:

- Admin purchase input and cancel by admin
- SQLite database with products, stock, and purchases
- Simple chatbot UI that proxies to OpenAI (if OPENAI_API_KEY is set)
- Admin purchase input and cancel by admin
- SQLite database with products, stock, and purchases

How to run

1. Install dependencies:

```powershell
npm install
```

2. Start the app:

```powershell
npm start
```

3. Open http://localhost:3000/admin to use the admin page. Purchases are visible at /purchases.

Environment

- Chat functionality was split into a separate repository `number_one_chatbot/`. Run that project for the chatbot UI and AI proxy (see `../number_one_chatbot/README.md`).

Notes

- DB file `database.sqlite` is created in project root. Seeded with 10 products and stock quantity 20 each.
- Cancelling a purchase sets `status` to `CANCELLED` and restores stock.
