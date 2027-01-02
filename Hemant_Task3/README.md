# OIBSIP
OASIS INFOBYTE  INTERNSHIP

# 🍕 SliceCraft — Full-Stack Pizza Delivery Web Application

**SliceCraft** is a full-stack MERN pizza ordering and inventory management platform built as part of the **Oasis Infobyte Internship (Task 3)**. It features a complete customer ordering experience—from JWT authentication and custom pizza building to Razorpay test checkout and live order tracking—alongside a dedicated Admin Dashboard with automated low-stock email alerts.

---

## ✨ Key Features

### 👤 User Side
- **User Registration & Email Verification:** Secure signup with `+91` 10-digit Indian mobile number validation and email verification link.
- **JWT-Based Authentication:** Protected login sessions using JSON Web Tokens (JWT).
- **Forgot Password Flow:** Password reset link sent directly to the user's registered email.
- **Preset Menu Dashboard:** Browse available pizzas loaded dynamically from the database.
- **Custom Pizza Builder (4 Steps):**
  1. Choose a Pizza Base (5 options)
  2. Choose a Sauce (5 options)
  3. Choose a Cheese Type
  4. Choose Vegetables (multi-select)
- **Cart & Order Summary:** Review items, quantities, and totals before payment.
- **Razorpay Checkout (Test Mode):** Simulated test-mode payment verification to confirm orders.
- **Real-Time Order Tracking:** Dedicated `Active Orders` and `All Orders` tabs with live polling (`Preparing` → `In the Kitchen` → `Sent to Delivery` → `Delivered`).

### 🛠️ Admin Side
- **Separate Admin Login:** Dedicated admin login route protected by role-based JWT authorization (not accessible from user registration).
- **Inventory Management Dashboard:** View current stock for pizza bases, sauces, cheeses, and vegetables.
- **Automatic Stock Deduction:** Inventory is automatically decremented whenever an order is confirmed.
- **Manual Stock Updates:** Add, subtract, or set exact stock quantities directly from the dashboard.
- **Add Preset Menu Pizzas:** Upload new pizzas with photos using Multer (displayed directly on the Home screen).
- **Automated Low-Stock Email Alerts:** Scheduled job using `node-cron` and `nodemailer` that checks stock against a configurable threshold (e.g., `< 20`) and emails the admin.
- **Live Order Management:** `Live Order Queue` and `All Orders` tabs with real-time status update dropdowns that sync to the user's dashboard.

---

## 🔐 Demo Admin Login (For Evaluation)

Use these credentials on the **Admin Login** page to explore the inventory dashboard, manual stock controls, and live order queue:

- **Email:** `admin@slicecraft.com`
- **Password:** `Admin@1234`

> **Note for Evaluators:**  
> - **User Access:** You can register and log in directly as a user with your own email address (this also lets you test **Email Verification** and **Forgot Password**).  
> - **Demo Admin Access & Low-Stock Alerts:** The credentials above are for a **demo admin account**. With this account, low-stock alerts will be **shown on the Admin Dashboard only** (not delivered to this demo email inbox). To test **Low-Stock Email Alerts** locally, set `ADMIN_EMAIL` in `backend/.env` to your own Gmail address.
---

## 🧰 Tech Stack

- **Frontend:** React.js, Vite, CSS, Axios, React Router
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Authentication & Security:** JWT, bcrypt / bcryptjs
- **Utilities & Integrations:** Razorpay (Test Mode), Nodemailer, `node-cron`, Multer

---

## 📁 Project Structure

```text
Hemant_Task3/
├── backend/
│   ├── controllers/        # Auth & order logic
│   ├── jobs/               # stockAlertJob.js (node-cron)
│   ├── models/             # User, Order, InventoryItem, Menu models
│   ├── routes/             # API routes
│   ├── utils/              # sendEmail helper
│   ├── createAdmin.js      # Creates demo admin account
│   ├── seed.js             # Seeds initial inventory/menu data
│   ├── server.js           # Express entry point
│   └── .env                # Environment variables
├── frontend/
│   ├── src/
│   │   ├── pages/          # Home, CustomPizza, MyOrders, AdminDashboard, etc.
│   │   ├── App.jsx         # Routes & app layout
│   │   └── index.css       # Global styles
│   └── package.json
└── README.md



```

---

## ⚙️ Environment Variables (`backend/.env`)

Create a `.env` file inside the `backend/` folder with the following keys:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key

EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_digit_gmail_app_password
ADMIN_EMAIL=admin_alert_email@gmail.com

# Optional: cron schedule for low-stock alerts (default: every hour)
LOW_STOCK_CRON=0 * * * *
```

---



## 🚀 Getting Started (Run Locally)

### 1. Clone the repository
```bash
git clone <your-github-repo-url>
cd Hemant_Task3
```

### 2. Setup Backend
```bash
cd backend
npm install
node seed.js          # Seed initial inventory/menu items
node createAdmin.js   # Create the demo admin account
npm run dev           # or node server.js
```

### 3. Setup Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```

The frontend and backend will on your localhost.

---


## 👨‍💻 Author

**Hemant Beldar**  
GitHub: [beldarhemant6-commits](https://github.com/beldarhemant6-commits)
