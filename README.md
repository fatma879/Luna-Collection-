Luna Collection

A full-stack e-commerce website built with the MERN stack (MongoDB, Express, React, Node.js). Customers can browse a catalogue of clothing and home pieces, save favourites, fill a bag, place an order with cash on delivery and follow it. An admin dashboard lets the shop owner manage products and orders.

The design is minimal and photo-led, with a soft palette of pastel pink, dusty pink and dark dusty pink.

Author: your name
Live demo: add the link after deployment
Final project: Full Stack Web Development bootcamp

Table of contents
Features
Tech stack
Project structure
Database models
API endpoints
Security choices
Getting started
Deployment
Challenges and what I learned
Possible improvements
Features
Customer
Create an account, log in and stay logged in after refreshing the page (JWT)
Browse products by category: Women, Men, Kids, Home, Accessories
Search by name, filter by category and maximum price, sort by newest, price or rating (filters live in the URL, so a filtered page can be shared)
Product page with several photos (gallery), size choice, quantity, stock information and reviews
Wishlist with a heart button on every product
Shopping bag saved in the browser; the number next to the bag counts the different items; the bag is emptied when the user logs out
Checkout with shipping details, cash on delivery and a flat 8 TND delivery fee
Order history with a status for every order (pending, shipped, delivered, cancelled)
Reviews and ratings, only for customers who have ordered the product
Responsive layout for phone, tablet and desktop
Admin
Protected dashboard, visible only to users with the admin role
Statistics: revenue, number of orders, pending orders, products, customers and best sellers
Add, edit and delete products (name, description, price, category, photos, sizes, stock, "featured" on the home page)
See every order and change its status; cancelling an order puts the pieces back in stock
Tech stack
Frontend
Tool	Use
React (with Vite)	Building the interface with components and hooks
React Router	Pages and navigation without reloading
Context API	Sharing the logged-in user and the bag between pages
Axios	Calling the API, with an interceptor that adds the login token
Plain CSS	Custom design with CSS variables (no UI library)
Backend
Tool	Use
Node.js + Express	Web server and REST API
MongoDB Atlas + Mongoose	Database, schemas and models
JSON Web Tokens (jsonwebtoken)	Login sessions
bcryptjs	Password hashing
cors	Allowing the frontend to call the API
dotenv	Keeping secrets out of the code (.env)
nodemon	Restarting the server automatically while developing
Tools

Git and GitHub, VS Code, the browser developer tools (Console and Network tabs), and PowerShell.

Project structure
luna-collection/
├── server/
│   ├── models/          User.js  Product.js  Order.js  Review.js
│   ├── middleware/      auth.js (protect, adminOnly)  errors.js
│   ├── routes/          auth.js  products.js  orders.js  reviews.js  wishlist.js
│   ├── server.js        entry point
│   ├── seed.js          sample products + admin account
│   └── .env             secrets (not uploaded to GitHub)
└── client/
    ├── public/          hero photo, category photos, product photos
    └── src/
        ├── context/     AuthContext.jsx  CartContext.jsx
        ├── components/  Navbar  Footer  ProductCard  Stars  ProtectedRoute
        ├── pages/       Home  Shop  ProductDetail  Cart  Checkout
        │                AuthPage  Orders  Wishlist  Admin
        ├── api.js       axios instance, money format, delivery fee
        ├── App.jsx      routes
        ├── main.jsx     providers
        └── index.css    the whole design
Database models
User: name, email (unique), hashed password, role (user or admin), wishlist (list of products)
Product: name, description, price, category, main photo, extra photos, sizes, stock, featured, average rating and rating count
Order: user, items, delivery fee, total, shipping address, payment method, status. Each item keeps a copy of the product name and price at the time of purchase, so old orders never change.
Review: user, product, rating (1 to 5), comment. One review per user per product.

Relations: an order belongs to a user and contains products, a review belongs to a user and a product, a user's wishlist points to products.

API endpoints
Method	Route	Access	Purpose
POST	/api/auth/register	public	Create an account
POST	/api/auth/login	public	Log in
GET	/api/auth/me	logged in	Restore the session
GET	/api/products	public	List products (search, filters, sort)
GET	/api/products/:id	public	One product
POST	/api/products	admin	Add a product
PUT	/api/products/:id	admin	Edit a product
DELETE	/api/products/:id	admin	Delete a product
POST	/api/orders	logged in	Place an order
GET	/api/orders/mine	logged in	My orders
GET	/api/orders	admin	All orders
GET	/api/orders/stats	admin	Dashboard numbers
PUT	/api/orders/:id/status	admin	Change an order status
GET	/api/reviews/product/:id	public	Reviews of a product
POST	/api/reviews/product/:id	logged in (buyers)	Add or update my review
GET	/api/wishlist	logged in	My wishlist
POST	/api/wishlist/:productId	logged in	Add or remove a product
Security choices
Passwords are hashed with bcrypt and never stored in plain text.
Protected routes check the JWT on the server (protect), and admin routes check the role (adminOnly). Hiding a page in React is not enough, because the real protection is on the server.
Prices and stock are checked on the server when an order is placed. The browser only sends product ids, sizes and quantities, so nobody can change a price from the browser.
The admin can only set an allowed list of product fields.
Search text is escaped before it is used in a regular expression.
Secrets (database address, JWT secret) live in .env, which is excluded from Git.
Getting started
Requirements

Node.js, npm, Git and a free MongoDB Atlas account.

1. Get the code
bash
git clone <your-repository-url>
cd luna-collection
2. Backend
bash
cd server
npm install

Create server/.env:

env
PORT=5001
MONGO_URI=your_mongodb_atlas_connection_string_with_/luna-collection
JWT_SECRET=a_long_random_sentence
CLIENT_URL=http://localhost:5173

In MongoDB Atlas, allow your IP address in Network Access, and use a database name without spaces (for example luna-collection).

Add the sample products and the admin account (run once, because it deletes all products before adding them):

bash
npm run seed

Start the server:

bash
npm run dev

You should see MongoDB connected and Server running on port 5001.

3. Frontend

In a second terminal:

bash
cd client
npm install

Create client/.env:

env
VITE_API_URL=http://localhost:5001/api

Start it:

bash
npm run dev

Open http://localhost:5173.

Demo admin account (created by the seed)
email:    admin@luna.com
password: Admin123!

These are for the demo only and must be changed for a real shop.

Product photos

Put images in client/public/product and write their path in the admin form, for example /product/sweater-pink.jpg. Use lowercase names without spaces. The home page photos are hero.jpg, women.jpg, men.jpg, kids.jpg, home.jpg and accessories.jpg in client/public.

Deployment

The project is prepared to be deployed with free services:

Database: MongoDB Atlas (already used during development)
Backend: Render (Web Service, root directory server, build command npm install, start command npm start)
Frontend: Vercel (root directory client, framework Vite, with a vercel.json rewrite so React Router pages can be refreshed)

Environment variables:

Render: MONGO_URI, JWT_SECRET, CLIENT_URL (the Vercel address, without a trailing slash)
Vercel: VITE_API_URL (the Render address followed by /api)
Challenges and what I learned
Environment variables: a missing JWT_SECRET or a database name with a space caused errors that looked unrelated. I learned to read the server terminal first, because it names the real cause.
Port conflict: another program (PostgreSQL) was already using port 5000, so the browser's requests never reached my server. I found it with netstat and tasklist and moved the project to port 5001.
CORS and MongoDB Atlas: the database refuses connections from IP addresses that are not allowed, and the browser refuses cross-origin calls unless the server accepts them.
Typos in field names (whishlist, adress, /starts): JavaScript and Mongoose are case-sensitive and silently ignore unknown fields, so a single wrong letter can make a feature fail without a clear error. Searching the code with Select-String helped me find them quickly.
Authentication flow: storing the token, sending it with every request, and verifying it on the server with middleware.
Server-side validation: never trusting the browser for prices, stock or totals.
Design: building a minimal, editorial layout from scratch with CSS variables, a responsive grid, a side drawer menu and a custom palette.
Possible improvements
Online payment
Uploading product photos instead of typing their path
Saving the bag in the database so it follows the account across devices
Colour options with their own stock
Confirmation emails
Delivery cost depending on the city, and free delivery above an amount
Automated tests

Luna Collection is a learning project built for a Full Stack Web Development bootcamp. Product names and descriptions are sample content.