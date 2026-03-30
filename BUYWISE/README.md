# BUYWISE

BUYWISE is a lightweight demo web app that compares product offers across shopping platforms (price, rating, reviews, delivery estimate) with a simple login → language selection → dashboard flow.

This project uses:
- Frontend: plain HTML/CSS/JS
- Backend: Python + Flask (auth + search API + static file server)

> Note: This is a demo/prototype. It does **not** fetch real-time data from Amazon/Flipkart/etc. Instead, it generates consistent demo offers per platform and provides “Buy” links that open the platform search page for the product.

---

## Features

- Login + Signup (Flask backend)
- Post-login language selection (English, Hindi, Urdu RTL, Marathi, Kannada, Tamil)
- Dashboard:
  - Select Country: India (IN) or United States (US)
  - Country-aware postal code:
    - IN: 6-digit PIN (pincode)
    - US: 5-digit ZIP
  - Country-aware platforms:
    - IN: Amazon, Flipkart, Myntra, Meesho, Blinkit, Zepto, Instamart, Snapdeal, AJIO, Nykaa
    - US: Amazon, Walmart, Target, Best Buy
  - Search + sort + delivery/rating filters
  - Select multiple results to compare
  - Click a product to open the relevant platform site (search URL)

---

## Requirements

- macOS (or any OS with Python 3)
- Python 3.10+ recommended
- Internet access (optional): the app can fall back to synthetic results if the demo upstream data source is unavailable.

---

## Run the server

### Option A: One-command runner (recommended)

From the project folder:

```bash
python3 run_buywise.py
```

This will:
- create a local virtual environment in `.venv/`
- install dependencies from `requirements.txt`
- start the Flask server

### Option B: macOS double-click

Double-click:
- `run_buywise.command`

### Option C: Shell script

```bash
./run_buywise.sh
```

---

## Open the app

Once the server is running, open:

- http://localhost:5173

Flow:
1. Sign up or log in
2. Choose a language
3. Use the dashboard (choose country → select platforms → search)

---

## API (for reference)

Base URL (local): `http://localhost:5173`

### `POST /api/auth/signup`
Request JSON:
```json
{
  "fullName": "Your Name",
  "email": "you@example.com",
  "password": "Passw0rd!"
}
```

### `POST /api/auth/login`
Request JSON:
```json
{
  "email": "you@example.com",
  "password": "Passw0rd!"
}
```

### `GET /api/search`
Headers:
- `Authorization: Bearer <token>`

Query params:
- `query` (string, required)
- `country` (`IN` or `US`, optional; defaults to `IN`)
- `pincode`
  - if `country=IN`: 6 digits required
  - if `country=US`: 5 digits required (ZIP)
- `platforms` (comma-separated platform ids, required)
- `deliverWithin` (number)
- `minRating` (number)
- `sort` (`priceAsc`, `priceDesc`, `ratingDesc`, `reviewsDesc`, `deliverySoon`)

Response JSON includes a `results` array, each with:
- `platformId`, `platformName`
- `title`, `price`, `rating`, `reviews`, `deliveryDays`
- `image`
- `url` (platform search link used when you click the product)

---

## Project files

- `index.html` / `script.js` — login
- `signup.html` / `signup.js` — signup
- `language.html` / `language.js` — language selection
- `dashboard.html` / `dashboard.js` — dashboard + search UI
- `styles.css` — styling
- `i18n.js` — translations + RTL handling
- `app.py` — Flask backend (static + auth + search)
- `run_buywise.py` / `run_buywise.sh` / `run_buywise.command` — server runners
- `data/` — JSON storage for users and sessions

---

## Troubleshooting

- If you see a “Failed to fetch” message:
  - Make sure the server is running (`python3 run_buywise.py`)
  - Open http://localhost:5173 in your browser

- If searches return no results:
  - Select a country and at least one platform
  - Check postal code format (IN = 6 digits, US = 5 digits)
  - Increase `Deliver within` or lower `Minimum Rating`
