# ShopSphere 🛍️

ShopSphere is a full-stack e-commerce web application built using React, Node.js, Express.js, and MongoDB. It provides a shopping experience where customers can browse products, manage their cart and wishlist, and place orders using Cash on Delivery (COD).

The application also includes an admin dashboard for managing products and customer orders.

## 🚀 Features

### Customer Features
- User registration and login.
- Browse and explore products.
- Search, filter, and sort products.
- Dedicated product details page.
- Add and remove products from the cart.
- Update product quantities in the cart.
- Add and remove products from the wishlist.
- Checkout using Cash on Delivery (COD).
- Place orders and view order history.
- View order details and status.

### Admin Features
- Secure admin authentication.
- Admin dashboard with order statistics.
- Manage products (Create, Read, Update, Delete).
- View and manage customer orders.
- Update order status.

### Additional Features
- Responsive user interface.
- JWT-based authentication.
- Password hashing using bcryptjs.
- MongoDB database integration.
- Cart and wishlist data persistence using browser localStorage.

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- HTML5
- CSS3
- JavaScript
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

**Development Tools**
- Git and GitHub
- VS Code
- npm
- ESLint

## 📸 Screenshots

### Homepage
![Homepage](screenshots/homepage.png)

### Products Page
![Products Page](screenshots/products.png)

### Product Details
![Product Details](screenshots/product-details.png)

### Shopping Cart
![Shopping Cart](screenshots/cart.png)

### Checkout
![Checkout](screenshots/checkout.png)

### Wishlist
![Wishlist](screenshots/wishlist.png)

### My Orders
![My Orders](screenshots/my-orders.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

## 📁 Project Structure

```text
ShopSphere/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── public/
│
├── screenshots/
│   ├── homepage.png
│   ├── products.png
│   ├── product-details.png
│   ├── cart.png
│   ├── checkout.png
│   ├── wishlist.png
│   ├── my-orders.png
│   └── admin-dashboard.png
│
├── src/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── pages/
│   ├── utils/
│   ├── App.css
│   ├── App.jsx
│   └── main.jsx
│
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MongoDB connection (MongoDB Atlas or a compatible MongoDB instance)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Bhavna851/ShopSphere.git
```

Navigate to the project directory:

```bash
cd ShopSphere
```

### 2. Install Frontend Dependencies

From the project root directory:

```bash
npm install
```

### 3. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install backend dependencies:

```bash
npm install
```

Create your environment file from the example.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Open `backend/.env` and configure the required environment variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
PORT=5000
NODE_ENV=development
DEMO_PASSWORD_RESET=false
```

Use your own MongoDB connection string and a strong, private JWT secret. Keep `.env` out of GitHub.

### 4. Start the Backend Server

From the backend directory:

```bash
npm run dev
```

The backend runs on the configured port, which defaults to 5000.

### 5. Start the Frontend

Open another terminal at the project root and run:

```bash
npm run dev
```

Vite starts the frontend development server. Open the local URL displayed in your terminal.

The frontend uses relative `/api` requests, which are forwarded to the backend through the Vite development proxy.

## 🔌 API Overview

The Express backend provides REST APIs for the application's functionality.

Some key endpoints include:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend health |
| GET | `/api/products` | Retrieve products |
| GET | `/api/products/:id` | Retrieve a product by ID |

The backend also includes routes for authentication, product management, and order management. Admin-only operations are protected using role-based authorization.

## 🔐 Authentication and Security

- User authentication using JSON Web Tokens (JWT).
- Password hashing using bcryptjs.
- Protected routes for authenticated users.
- Role-based authorization for admin operations.
- Environment variables for sensitive configuration.

## 🧪 Validation

Run the following commands from the project root:

**Run ESLint:**

```bash
npm run lint
```

**Create a production build:**

```bash
npm run build
```

## 💳 Payment Method

ShopSphere currently supports **Cash on Delivery (COD)**. Online payment gateway integration is not included.

## 🔮 Future Improvements

- Online payment gateway integration.
- Product reviews and ratings.
- Enhanced order tracking.
- Additional customer and admin features.

## 👩‍💻 Developer

Developed as a full-stack web development project to practice frontend development, backend API development, database integration, authentication, and application functionality.

**GitHub:** [Bhavna851](https://github.com/Bhavna851)

**Repository:** [ShopSphere](https://github.com/Bhavna851/ShopSphere)

