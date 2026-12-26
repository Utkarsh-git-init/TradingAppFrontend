# TradeCurse – Trading Platform Frontend

The frontend for **TradeCurse**, a simulated stock trading platform built with React. It provides an interactive interface for exploring companies, monitoring live stock prices, viewing candlestick charts, and managing virtual trades and portfolios.

TradeCurse simulates an Indian stock market environment where users can buy and sell stocks using virtual money without risking real capital.

## 🚀 Features

### 🔐 Authentication
- User registration and login.
- JWT-based authentication.
- Persistent authentication state.
- Protected routes for authenticated users.

### 📊 Market Dashboard
- Browse available companies.
- View stock prices and company information.
- Explore companies across different sectors.
- Monitor market movements.

### 📈 Interactive Stock Charts
- Real-time stock price updates.
- Candlestick charts powered by Lightweight Charts.
- Multiple chart intervals:
    - 1 Hour
    - 6 Hours
    - 24 Hours
    - 1 Week
    - 1 Month
- Live updates using Server-Sent Events (SSE).

### 💹 Trading Interface
- Place market orders.
- Place limit orders.
- Buy and sell stocks.
- View order details and execution status.
- Cancel pending orders.
- Track order history.

### 💰 Portfolio Management
- View virtual wallet balance.
- Monitor available and reserved funds.
- Track stock holdings and positions.
- Monitor portfolio performance.

### 🎨 UI & Experience
- Responsive user interface.
- Light and dark themes.
- Reusable React components.
- Client-side routing.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | UI development |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| Tailwind CSS | Styling |
| React Router | Client-side routing |
| Axios | HTTP requests |
| Lightweight Charts | Financial charts |
| Server-Sent Events | Real-time market updates |
| React Icons | UI icons |
| Vercel | Deployment |

## 🏗️ Project Structure

```text
src/
│
├── components/
│   ├── common/
│   ├── layout/
│   └── ...
│
├── context/
│   └── auth/
│
├── pages/
│   ├── Home/
│   ├── Company/
│   ├── Orders/
│   ├── Portfolio/
│   └── ...
│
├── services/
│   └── API communication
│
├── hooks/
│
├── assets/
│
├── App.jsx
└── main.jsx
```

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone <repository-url>
cd TradingAppFrontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8081
```

Replace the URL with your deployed backend URL when connecting to a production environment.

### 4. Start the development server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

### 5. Build for production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## 🔗 Backend Integration

The frontend communicates with the TradeCurse Spring Boot backend for:

- User authentication and authorization.
- Company and market data.
- Order placement and cancellation.
- Wallet and portfolio information.
- Real-time stock price streaming.
- Candlestick chart updates.

REST APIs are accessed through HTTP requests, while Server-Sent Events provide real-time market updates.

**Backend Repository:** [TradeCurse Backend](<https://github.com/Utkarsh-git-init/TradingAppBackend>)

## 🌐 Deployment

The frontend is deployed using Vercel.

The production environment communicates with the deployed Spring Boot backend through the configured API base URL.

## 🔮 Future Improvements

- Enhanced portfolio analytics.
- Advanced charting tools and technical indicators.
- Improved market visualization.
- Better trading performance insights.
- Additional dashboard customization.

## ⚠️ Disclaimer

TradeCurse is an educational stock market simulation project.

It does not connect to real stock exchanges or execute actual financial transactions. All trading activities use simulated market data and virtual currency.

## 👨‍💻 Developer

**TradeCurse** – A personal project exploring frontend development, financial data visualization, real-time web communication, and trading interfaces.

Built with React and Vite.