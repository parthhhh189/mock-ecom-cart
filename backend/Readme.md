# 🛒 Backend - Mock E-Com Cart

Built with **Node.js + Express + MongoDB (Mongoose)**

##  API Endpoints

| Method | Endpoint | Description |
|--------|-----------|-------------|
| GET | /api/products | Get all products |
| GET | /api/cart | Get cart + total |
| POST | /api/cart | Add item to cart |
| PUT | /api/cart/:id | Update qty |
| DELETE | /api/cart/:id | Remove item |
| POST | /api/cart/checkout | Mock checkout |

##  Setup
```bash
npm install
npm start
