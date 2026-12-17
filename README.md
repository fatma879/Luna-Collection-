# Luna Collection

Luna Collection is a full-stack e-commerce website that I built with the MERN stack as my final bootcamp project. Customers can browse products by category, search and filter them, save favourites, place orders and track them, while the admin manages products and orders from a dashboard.

## Features

**Customer**
- Registration, login and a session that stays active after a page refresh
- Products in five categories: Women, Men, Kids, Home and Accessories
- Search, price filter and sorting
- Product page with a photo gallery, sizes and reviews
- Wishlist and shopping bag
- Checkout with cash on delivery and a flat delivery fee of 8 TND
- Order history with the status of each order

**Admin**
- Dashboard with sales statistics
- Adding, editing and deleting products
- Viewing all orders and updating their status

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React (Vite), React Router, Context API, Axios, CSS |
| Backend | Node.js, Express, JWT, bcryptjs, CORS, dotenv |
| Database | MongoDB Atlas, Mongoose |
| Tools | Git, GitHub, VS Code, nodemon |

## Getting Started

**Requirements:** Node.js, Git and a free MongoDB Atlas account.

### 1. Clone the repository

```bash
git clone <repository-url>
cd luna-collection
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a file named `.env` in the `server` folder:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

The database name in the connection string must not contain spaces, for example `/luna-collection`.

Add the sample products and the admin account (run this once only, because it replaces all existing products), then start the server:

```bash
npm run seed
npm run dev
```

### 3. Set up the frontend

In a second terminal:

```bash
cd client
npm install
```

Create a file named `.env` in the `client` folder:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the application:

```bash
npm run dev
```

The website opens at `http://localhost:5173`.

## Demo Access

**Customer account:** create one from the registration page.
