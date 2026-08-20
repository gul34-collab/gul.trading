# Gul Trade

> **AI-Powered Trading Intelligence**

Gul Trade is a modern, professional AI Trading Assistant platform powered by the **Qwen/Qwen3.8-2.4T-A95B** model via Hugging Face backend inference. It integrates live cryptocurrency market data, mathematical indicator calculations (RSI, MACD, EMAs, Support & Resistance), and probabilistic market analysis within a sleek dark trading terminal interface.

---

## 🚀 Key Features

- **AI Trading Agent Chatbox**: Specialized in financial markets, cryptocurrency, technical analysis, and market structure.
- **Qwen Model Integration**: Dedicated backend AI service powered by `Qwen/Qwen3.8-2.4T-A95B` using Hugging Face inference.
- **Zero Hallucinated / Fake Market Data**: Live prices and technical indicators are computed from actual market candle history before passing grounded context to Qwen.
- **General & Trading Intelligence**: Seamlessly answers general knowledge, programming, AI, and math queries, while switching into structured **Trading Analyst Mode** for market queries.
- **Risk-Aware Analysis**: Employs probabilistic reasoning with clear risk management notes and never provides guaranteed financial claims.
- **Live Technical Indicators**: Computes RSI (14), MACD (12, 26, 9), EMA 20, EMA 50, EMA 200, Bollinger Bands, and Support/Resistance levels.
- **Interactive Price Charts**: Built with Recharts supporting 1H, 4H, 1D, 1W, and 1M timeframes.
- **Watchlist & Market Overview**: Live market feeds for BTC, ETH, SOL, BNB, XRP, and more with localStorage persistence.
- **Secure Backend Architecture**: API keys (`HF_TOKEN`) remain securely stored in the backend environment and are never exposed to the frontend client.

---

## 🛠️ Architecture & Flow

```
User Query
    │
    ▼
React Frontend (Vite + Tailwind CSS + Lucide + Recharts)
    │
    ▼ POST /api/chat
FastAPI Backend
    │
    ├── 1. Query Classifier & Symbol Extractor
    ├── 2. Market Data Tool (Binance / CoinGecko REST APIs)
    ├── 3. Technical Analysis Engine (RSI, MACD, EMAs, Support/Resistance)
    └── 4. Hugging Face Inference Engine (Qwen/Qwen3.8-2.4T-A95B)
            │
            ▼
    Structured Grounded Response
            │
            ▼
React Chat Interface & Asset Analysis Cards
```

---

## 📦 Tech Stack

### Backend
- **Python 3.10+**
- **FastAPI** (High-performance asynchronous REST API)
- **Pydantic v2** (Type validation and schemas)
- **HTTPX** (Asynchronous HTTP client for Hugging Face and Binance APIs)
- **Uvicorn** (ASGI production server)

### Frontend
- **React 19** + **Vite 6**
- **Tailwind CSS** (Custom dark terminal styling)
- **Lucide React** (Modern iconography)
- **Recharts** (Interactive candlestick & area charts)
- **React Markdown** (Formatted AI responses)

---

## ⚙️ Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Hugging Face AI Configuration
HF_TOKEN=your_huggingface_token_here
MODEL_NAME=Qwen/Qwen3.8-2.4T-A95B
HF_INFERENCE_ENDPOINT=https://api-inference.huggingface.co

# Market Data Configuration
MARKET_DATA_PROVIDER=binance
BINANCE_BASE_URL=https://api.binance.com/api/v3
CACHE_TTL_SECONDS=10

# Server Settings
HOST=0.0.0.0
PORT=8000
DEBUG=True
```

> **Security Note:** The `.env` file is included in `.gitignore` and is never committed to source control or exposed to the frontend.

---

## 🚀 Getting Started

### 1. Backend Setup

```bash
cd backend

# Create and activate virtual environment (optional but recommended)
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env from template
copy .env.example .env

# Run FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at:
- **REST API**: `http://localhost:8000`
- **Interactive Swagger Docs**: `http://localhost:8000/docs`

### 2. Frontend Setup

```bash
cd frontend

# Install npm dependencies
npm install

# Start development server
npm run dev
```

The frontend will run at `http://localhost:5173`.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/chat` | Send messages and conversation history to Gul Trade AI |
| `GET` | `/api/markets` | Retrieve top cryptocurrency 24h tickers |
| `GET` | `/api/market/{symbol}` | Get 24h statistics for a specific asset |
| `GET` | `/api/market/{symbol}/history` | Get OHLCV candlestick historical data |
| `GET` | `/api/analysis/{symbol}` | Compute complete technical analysis matrix |
| `GET` | `/api/health` | Service health status and model configuration |

### Example Chat Request

```json
POST /api/chat
Content-Type: application/json

{
  "message": "Analyze BTC and explain its current trend",
  "symbol": "BTCUSDT",
  "conversation": []
}
```

---

## 🛡️ Risk Disclaimer

Gul Trade is designed for educational and market research purposes only. It does not offer financial advice or guaranteed trading outcomes. Cryptocurrency and financial markets involve substantial risk of loss. Always exercise independent judgment and implement proper risk management.
