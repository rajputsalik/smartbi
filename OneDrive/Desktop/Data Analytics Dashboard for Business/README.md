# Smart Business Intelligence Dashboard

A production-ready web application that turns raw Excel/CSV data into actionable insights, forecasting, and decision support.

## Tech Stack

- **Frontend:** React 18, Tailwind CSS, Chart.js, React Router, jsPDF
- **Backend:** Node.js, Express
- **Database:** MongoDB
- **File handling:** CSV/XLSX upload (xlsx, csv-parse, multer)
- **Auth:** JWT

## Features

1. **Authentication** – User registration, login, JWT, protected routes
2. **Excel/CSV Upload** – Auto column detection (Date, Sales, Profit, Region, Product Category), cleaning, MongoDB storage
3. **Interactive Dashboard** – KPIs (Total Sales, Profit, Growth %, Top Product, Top Region), Line/Bar/Pie charts, date/region/category filters
4. **Auto Insights** – Generated text cards (e.g. “Sales increased by 12%”, “West region generated highest revenue”)
5. **Sales Forecasting** – Linear regression / moving average, next month prediction, forecast chart
6. **Smart Alerts** – Alerts when sales drop >15%, profit is negative, or a region underperforms
7. **Executive Summary** – KPI summary, key insights, forecast, top/bottom performers
8. **Natural Language Filter** – Basic keyword-to-filter (e.g. “Show sales in Gujarat”, “Top products this month”)
9. **PDF Report** – Download report as PDF
10. **Responsive** – Mobile-friendly layout

## Project Structure

```
Data Analytics Dashboard for Business/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js            # JWT protect
│   │   └── upload.js          # Multer CSV/XLSX
│   ├── models/
│   │   ├── User.js
│   │   ├── Dataset.js
│   │   └── Alert.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── datasets.js
│   │   └── analytics.js
│   ├── utils/
│   │   ├── dataProcessor.js   # Excel/CSV parse, column detection, clean
│   │   ├── analytics.js       # Aggregations, filters
│   │   ├── forecasting.js     # Moving avg, linear regression
│   │   ├── insights.js        # Auto insight text
│   │   ├── alerts.js          # Alert rules
│   │   └── nlFilter.js        # NL query → filters
│   ├── uploads/               # Temp uploads (created automatically)
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/api.js
│   │   ├── context/AuthContext.jsx
│   │   ├── components/
│   │   │   ├── charts/        # Line, Bar, Pie, Forecast
│   │   │   ├── Navbar.jsx, Layout.jsx, ProtectedRoute.jsx
│   │   │   ├── FileUpload.jsx, Filters.jsx, KPICards.jsx
│   │   │   ├── InsightCards.jsx, NLSearch.jsx, AlertPanel.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx, Register.jsx
│   │   │   ├── Dashboard.jsx, ExecutiveSummary.jsx
│   │   ├── utils/pdfExport.js
│   │   ├── App.jsx, main.jsx, index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── sample_data/
│   └── sample_sales_data.csv  # Sample file for testing
└── README.md
```

## Step-by-Step: How to Run

### Prerequisites

- **Node.js** 18+ and **npm**
- **MongoDB** running locally (e.g. `mongod`) or a MongoDB Atlas connection string

### 1. Clone / open project

```bash
cd "c:\Users\atif0\OneDrive\Desktop\Data Analytics Dashboard for Business"
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create `.env` from the example:

```bash
copy .env.example .env
```

Edit `.env` and set:

- `PORT=5000`
- `MONGODB_URI=mongodb://localhost:27017/smart-bi-dashboard` (or your MongoDB URI)
- `JWT_SECRET=your-super-secret-jwt-key-change-in-production`

Start the server:

```bash
npm run dev
```

Backend runs at **http://localhost:5000**. Health check: **http://localhost:5000/api/health**

### 3. Frontend setup

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:3000** and proxies `/api` to the backend.

### 4. Use the app

1. Open **http://localhost:3000**
2. **Register** a new account (or **Login**)
3. On the **Dashboard**, upload a **CSV** or **Excel** file (see sample format below)
4. Select the dataset, apply **filters** and **Natural Language** search if needed
5. View **KPIs**, **charts**, **insights**, **forecast**, and **alerts**
6. Open **Executive Summary** for a decision-focused summary
7. Use **Download PDF Report** to export

## Sample Excel/CSV Format for Testing

Use the provided **sample_sales_data.csv** or create a file with columns like:

| Date       | Sales  | Profit  | Region | Product Category |
|-----------|--------|---------|--------|-------------------|
| 2024-01-15| 12000  | 2400    | West   | Electronics       |
| 2024-01-16| 8500   | 1700    | East   | Furniture         |
| 2024-02-01| 15000  | 3000    | North  | Electronics       |

- **Date** – Any date format Excel/JS can parse
- **Sales** – Numeric (revenue)
- **Profit** – Numeric
- **Region** – Text (e.g. West, East, North, South, Gujarat)
- **Product Category** – Text (e.g. Electronics, Furniture)

Column names are **auto-detected** (e.g. “Order Date”, “Revenue”, “Product Category” also work). Missing values are cleaned (numeric → 0, text → “Unknown”/“Uncategorized”).

## API Routes (summary)

- `POST /api/auth/register` – Register
- `POST /api/auth/login` – Login
- `GET /api/auth/me` – Current user (protected)
- `POST /api/datasets/upload` – Upload CSV/XLSX (protected)
- `GET /api/datasets` – List datasets (protected)
- `GET /api/datasets/:id` – Get dataset + rows (protected)
- `GET /api/analytics/:datasetId/summary?startDate&endDate&region&category&nl` – KPIs (protected)
- `GET /api/analytics/:datasetId/charts` – Chart data (protected)
- `GET /api/analytics/:datasetId/insights` – Auto insights (protected)
- `GET /api/analytics/:datasetId/forecast?method=linear_regression|moving_average` – Forecast (protected)
- `GET /api/analytics/:datasetId/executive` – Executive summary (protected)
- `GET /api/analytics/alerts/list` – User alerts (protected)
- `PATCH /api/analytics/alerts/:id/read` – Mark alert read (protected)

## Database schema (MongoDB)

- **User:** `name`, `email`, `password` (hashed)
- **Dataset:** `userId`, `name`, `originalFileName`, `columnMapping`, `rows[]`, `stats`
- **Alert:** `userId`, `datasetId`, `type`, `title`, `message`, `severity`, `read`, `metadata`

## License

MIT.
