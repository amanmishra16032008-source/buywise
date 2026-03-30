from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
import time
from pathlib import Path
from typing import Any, Dict, Optional
from urllib.parse import quote_plus

import requests
from requests import RequestException
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
USERS_FILE = DATA_DIR / "users.json"
SESSIONS_FILE = DATA_DIR / "sessions.json"

APP_PORT = int(os.environ.get("PORT", "5173"))

app = Flask(__name__, static_folder=None)

_CATALOG_CACHE: dict[str, Any] = {"ts": 0.0, "products": []}


def _ensure_data_files() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not USERS_FILE.exists():
        USERS_FILE.write_text(json.dumps({"users": []}, indent=2), encoding="utf-8")
    if not SESSIONS_FILE.exists():
        SESSIONS_FILE.write_text(json.dumps({"sessions": []}, indent=2), encoding="utf-8")


def _read_json(path: Path) -> Dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def _write_json(path: Path, data: Dict[str, Any]) -> None:
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")


def _stable_int(seed: str, mod: int) -> int:
    h = hashlib.blake2b(seed.encode("utf-8"), digest_size=8).digest()
    return int.from_bytes(h, "big") % mod


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", (text or "").casefold())


def _fetch_catalog_products() -> list[dict[str, Any]]:
    # Cache for 10 minutes to keep searches fast and consistent.
    now = time.time()
    if _CATALOG_CACHE["products"] and (now - float(_CATALOG_CACHE["ts"])) < 600:
        return list(_CATALOG_CACHE["products"])

    try:
        resp = requests.get("https://dummyjson.com/products", params={"limit": 200, "skip": 0}, timeout=20)
    except RequestException:
        return list(_CATALOG_CACHE.get("products") or [])

    if resp.status_code != 200:
        return list(_CATALOG_CACHE.get("products") or [])

    payload = resp.json() or {}
    products = list(payload.get("products") or [])
    _CATALOG_CACHE["ts"] = now
    _CATALOG_CACHE["products"] = products
    return list(products)


def _synthesize_products_for_query(query: str, pincode: str) -> list[dict[str, Any]]:
    # Last-resort fallback: generate a few plausible products that match the query,
    # so the demo behaves like a platform search even for unknown model names.
    q = (query or "").strip()
    tokens = set(_tokenize(q))

    phone_hints = {"phone", "phones", "smartphone", "android", "iphone", "samsung", "moto", "motorola", "edge", "stylus", "mobile"}
    laptop_hints = {"laptop", "macbook", "dell", "hp", "lenovo", "asus"}
    audio_hints = {"earbuds", "earphones", "headphones", "airpods", "buds"}

    chip_snack_hints = {"lays", "kurkure", "chips", "snack", "namkeen"}
    biscuit_hints = {"biscuit", "biscuits", "cookies", "cookie"}
    noodles_hints = {"maggi", "noodles", "noodle"}

    beverage_hints = {"pepsi", "coke", "coca", "cola", "sprite", "fanta", "soda", "drink", "beverage", "juice", "water"}

    base_usd = 200.0
    category = "general"

    # Prefer food/drink classification first so brand queries like "pepsi" don't get chip/snack variants.
    if tokens & beverage_hints:
        base_usd = 1.8
        category = "beverage"
    elif tokens & noodles_hints:
        base_usd = 0.9
        category = "noodles"
    elif tokens & chip_snack_hints:
        base_usd = 2.2
        category = "chips"
    elif tokens & biscuit_hints:
        base_usd = 1.6
        category = "biscuits"
    elif tokens & phone_hints:
        base_usd = 380.0
        category = "phone"
    elif tokens & laptop_hints:
        base_usd = 980.0
        category = "laptop"
    elif tokens & audio_hints:
        base_usd = 120.0
        category = "audio"

    base_id = hashlib.blake2b(f"{q}|{pincode}".encode("utf-8"), digest_size=4).hexdigest()

    variants: list[str] = []
    if category == "beverage":
        variants = ["250ml", "500ml", "1L", "2L", "Pack of 6"]
    elif category == "noodles":
        variants = ["70g", "140g", "Masala", "Family Pack"]
    elif category == "chips":
        variants = ["Classic Salted", "Masala", "Spicy", "52g", "90g", "Party Pack"]
    elif category == "biscuits":
        variants = ["50g", "100g", "200g", "Choco", "Butter"]
    elif category == "phone":
        if "stylus" in tokens:
            variants.append("Stylus Edition")
        variants += ["128GB", "256GB", "Pro"]
    elif category == "laptop":
        variants = ["8GB RAM", "16GB RAM", "512GB SSD", "Pro"]
    elif category == "audio":
        variants = ["Wireless", "Bass Boost", "Pro", "Noise Cancelling"]
    else:
        variants = ["Standard", "Plus", "Premium", "Value Pack"]

    out: list[dict[str, Any]] = []
    for i, v in enumerate(variants[:4]):
        jitter_mod = 220
        if category in ("chips", "biscuits", "noodles"):
            jitter_mod = 25
        if category == "beverage":
            jitter_mod = 18
        jitter = _stable_int(f"{q}|{pincode}|{v}|price", jitter_mod)
        floor_price = 1.0 if category in ("chips", "biscuits", "noodles", "beverage") else 25.0
        price = max(floor_price, base_usd + jitter)
        rating = 3.8 + (_stable_int(f"{q}|{pincode}|{v}|rating", 12) / 10)  # 3.8..5.0
        stock = 40 + _stable_int(f"{q}|{pincode}|{v}|stock", 260)
        out.append(
            {
                "id": int(f"{base_id}{i}"[:8], 16) % 10_000_000,
                "title": f"{q} ({v})",
                "price": round(price, 2),
                "rating": round(min(5.0, rating), 1),
                "stock": int(stock),
                "thumbnail": None,
            }
        )

    return out


def _fallback_match_products(query: str, max_items: int = 50) -> list[dict[str, Any]]:
    q_tokens = _tokenize(query)
    if not q_tokens:
        return []

    products = _fetch_catalog_products()
    scored: list[tuple[int, int, dict[str, Any]]] = []
    for p in products:
        title = str(p.get("title") or "")
        brand = str(p.get("brand") or "")
        category = str(p.get("category") or "")
        description = str(p.get("description") or "")

        title_l = title.casefold()
        blob = f"{title} {brand} {category} {description}".casefold()

        score = 0
        for tok in q_tokens:
            if len(tok) <= 1:
                continue
            if tok in title_l:
                score += 6
            elif tok in blob:
                score += 3

        # Light boost when many tokens match
        if score and len(q_tokens) >= 3:
            score += min(6, score // 6)

        if score > 0:
            scored.append((score, int(p.get("id") or 0), p))

    scored.sort(key=lambda t: (-t[0], t[1]))
    if scored:
        return [p for _, _, p in scored[:max_items]]

    # If nothing matches (very specific / unknown model names), fall back to likely categories.
    token_set = set(q_tokens)
    phone_hints = {"phone", "phones", "smartphone", "android", "iphone", "samsung", "moto", "motorola", "edge", "stylus", "mobile"}
    laptop_hints = {"laptop", "macbook", "dell", "hp", "lenovo", "asus"}

    preferred_categories: list[str] = []
    if token_set & phone_hints:
        preferred_categories = ["smartphones", "mobile-accessories"]
    elif token_set & laptop_hints:
        preferred_categories = ["laptops"]

    if preferred_categories:
        picked = [p for p in products if str(p.get("category") or "") in preferred_categories]
        picked.sort(key=lambda p: int(p.get("id") or 0))
        return picked[:max_items]

    return []


def _normalize_email(email: str) -> str:
    return (email or "").strip().lower()


def _hash_password(password: str, salt_hex: str, iterations: int = 200_000) -> str:
    salt = bytes.fromhex(salt_hex)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations, dklen=32)
    return dk.hex()


def _make_salt() -> str:
    return secrets.token_hex(16)


def _make_token() -> str:
    return secrets.token_hex(24)


def _create_session(user_id: str) -> str:
    store = _read_json(SESSIONS_FILE)
    token = _make_token()
    store["sessions"].append({"token": token, "userId": user_id, "createdAt": int(time.time() * 1000)})
    _write_json(SESSIONS_FILE, store)
    return token


def _get_bearer_token() -> Optional[str]:
    auth = request.headers.get("Authorization", "")
    if not auth:
        return None
    parts = auth.split(" ", 1)
    if len(parts) != 2:
        return None
    if parts[0].lower() != "bearer":
        return None
    return parts[1].strip() or None


def _require_auth() -> str:
    token = _get_bearer_token()
    if not token:
        raise PermissionError("Missing auth token")

    store = _read_json(SESSIONS_FILE)
    sess = next((s for s in store.get("sessions", []) if s.get("token") == token), None)
    if not sess:
        raise PermissionError("Invalid token")

    return str(sess.get("userId"))


@app.after_request
def add_cors_headers(resp):
    # Dev-friendly CORS: allows running from file:// or a different local server
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    resp.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
    return resp


@app.route("/api/auth/signup", methods=["POST", "OPTIONS"])
def api_signup():
    if request.method == "OPTIONS":
        return ("", 204)

    body = request.get_json(silent=True) or {}
    full_name = str(body.get("fullName", "")).strip()
    email = _normalize_email(str(body.get("email", "")))
    password = str(body.get("password", ""))

    if not full_name or len(full_name) < 2:
        return jsonify({"error": "Invalid name"}), 400
    if not email or "@" not in email:
        return jsonify({"error": "Invalid email"}), 400
    if not password or len(password) < 6:
        return jsonify({"error": "Password too short"}), 400

    store = _read_json(USERS_FILE)
    if any(u.get("email") == email for u in store.get("users", [])):
        return jsonify({"error": "Email already exists"}), 409

    salt = _make_salt()
    password_hash = _hash_password(password, salt)
    user = {
        "id": _make_token(),
        "fullName": full_name,
        "email": email,
        "passwordHash": password_hash,
        "salt": salt,
        "createdAt": int(time.time() * 1000),
    }
    store["users"].append(user)
    _write_json(USERS_FILE, store)

    token = _create_session(user["id"])
    return jsonify({"token": token, "user": {"id": user["id"], "fullName": user["fullName"], "email": user["email"]}})


@app.route("/api/auth/login", methods=["POST", "OPTIONS"])
def api_login():
    if request.method == "OPTIONS":
        return ("", 204)

    body = request.get_json(silent=True) or {}
    email = _normalize_email(str(body.get("email", "")))
    password = str(body.get("password", ""))

    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400

    store = _read_json(USERS_FILE)
    user = next((u for u in store.get("users", []) if u.get("email") == email), None)
    if not user:
        return jsonify({"error": "Invalid credentials"}), 401

    attempted = _hash_password(password, str(user.get("salt")))
    if not hmac.compare_digest(attempted, str(user.get("passwordHash"))):
        return jsonify({"error": "Invalid credentials"}), 401

    token = _create_session(str(user.get("id")))
    return jsonify({"token": token, "user": {"id": user.get("id"), "fullName": user.get("fullName"), "email": user.get("email")}})


@app.route("/api/search", methods=["GET", "OPTIONS"])
def api_search():
    if request.method == "OPTIONS":
        return ("", 204)

    try:
        _require_auth()
    except PermissionError as e:
        return jsonify({"error": str(e)}), 401

    query = (request.args.get("query") or "").strip()
    country = (request.args.get("country") or "IN").strip().upper()
    pincode = (request.args.get("pincode") or "").strip()
    deliver_within = int(request.args.get("deliverWithin") or 3)
    min_rating = float(request.args.get("minRating") or 0)
    sort = (request.args.get("sort") or "priceAsc").strip()
    platforms_param = (request.args.get("platforms") or "").strip()

    if not query:
        return jsonify({"error": "query is required"}), 400

    if country not in ("IN", "US"):
        return jsonify({"error": "country must be IN or US"}), 400

    if country == "IN":
        if not (pincode.isdigit() and len(pincode) == 6):
            return jsonify({"error": "pincode must be 6 digits"}), 400
    else:
        # US: ask for ZIP code
        if not (pincode.isdigit() and len(pincode) == 5):
            return jsonify({"error": "zip must be 5 digits"}), 400

    postal_seed = pincode or ("000000" if country == "IN" else "00000")

    def platform_search_url(platform_id: str, title: str) -> str:
        q = quote_plus((title or query).strip() or query)
        pid = (platform_id or "").strip().lower()
        if pid == "amazon":
            domain = "www.amazon.com" if country == "US" else "www.amazon.in"
            return f"https://{domain}/s?k={q}"
        if pid == "flipkart":
            return f"https://www.flipkart.com/search?q={q}"
        if pid == "myntra":
            return f"https://www.myntra.com/search?query={q}"
        if pid == "meesho":
            return f"https://www.meesho.com/search?q={q}"
        if pid == "blinkit":
            return f"https://www.blinkit.com/s/?q={q}"
        if pid == "zepto":
            return f"https://www.zeptonow.com/search?query={q}"
        if pid == "instamart":
            return f"https://www.swiggy.com/instamart/search?query={q}"
        if pid == "snapdeal":
            return f"https://www.snapdeal.com/search?keyword={q}"
        if pid == "ajio":
            return f"https://www.ajio.com/search/?text={q}"
        if pid == "nykaa":
            return f"https://www.nykaa.com/search/result/?q={q}"
        if pid == "walmart":
            return f"https://www.walmart.com/search?q={q}"
        if pid == "target":
            return f"https://www.target.com/s?searchTerm={q}"
        if pid == "bestbuy":
            return f"https://www.bestbuy.com/site/searchpage.jsp?st={q}"
        return f"https://www.google.com/search?q={q}"

    def fetch_products(q: str) -> list[dict[str, Any]]:
        try:
            resp = requests.get(
                "https://dummyjson.com/products/search",
                params={"q": q, "limit": 50},
                timeout=15,
            )
        except RequestException as e:
            raise RuntimeError("Upstream search failed") from e

        if resp.status_code != 200:
            raise RuntimeError("Upstream search failed")

        payload = resp.json() or {}
        return list(payload.get("products") or [])

    # Public demo API for live-ish results, with small query normalization and local fallback
    try:
        upstream_products = fetch_products(query)
        if len(upstream_products) < 5 and query.lower().endswith("s") and len(query) > 2:
            alt = query[:-1].strip()
            if alt:
                more = fetch_products(alt)
                by_id: dict[str, dict[str, Any]] = {}
                for p in upstream_products + more:
                    by_id[str(p.get("id"))] = p
                upstream_products = list(by_id.values())

        # If still too few matches (very specific queries), use a token-based fallback
        if len(upstream_products) < 5:
            fallback = _fallback_match_products(query, max_items=50)
            if fallback:
                by_id = {str(p.get("id")): p for p in fallback}
                for p in upstream_products:
                    by_id[str(p.get("id"))] = p
                upstream_products = list(by_id.values())

        # Quality check: DummyJSON can return irrelevant items for niche queries.
        # If none of the query tokens appear in the top titles, treat as 'no real results'.
        q_tokens = set(_tokenize(query))
        q_core = [t for t in q_tokens if len(t) > 2 and not t.isdigit()]
        if q_core and upstream_products:
            def match_count_in_title(prod: dict[str, Any]) -> int:
                title = str(prod.get("title") or "").casefold()
                return sum(1 for t in q_core if t in title)

            best = max((match_count_in_title(p) for p in upstream_products[:12]), default=0)
            # If we can't match enough meaningful tokens in any top title,
            # treat upstream as irrelevant for this niche query.
            if len(q_core) >= 2 and best < 2:
                upstream_products = _synthesize_products_for_query(query, pincode)
            elif len(q_core) == 1 and best < 1:
                # Single-token product searches like "lays" or "kurkure" can be noisy upstream.
                token_set = set(q_core)
                domain_tokens = {
                    "lays",
                    "kurkure",
                    "chips",
                    "snack",
                    "namkeen",
                    "biscuit",
                    "cookies",
                    "maggi",
                    "noodles",
                    "coke",
                    "pepsi",
                    "phone",
                    "smartphone",
                    "laptop",
                    "macbook",
                }
                if token_set & domain_tokens:
                    upstream_products = _synthesize_products_for_query(query, pincode)

        # Final fallback: synthesize query-relevant items so the demo doesn't return empty.
        if len(upstream_products) < 5:
            upstream_products = _synthesize_products_for_query(query, pincode)
    except RuntimeError:
        # If the upstream is unavailable, still return useful demo results.
        upstream_products = _synthesize_products_for_query(query, pincode)

    if country == "US":
        platforms = [
            {"id": "amazon", "name": "Amazon"},
            {"id": "walmart", "name": "Walmart"},
            {"id": "target", "name": "Target"},
            {"id": "bestbuy", "name": "Best Buy"},
        ]
    else:
        platforms = [
            {"id": "amazon", "name": "Amazon"},
            {"id": "flipkart", "name": "Flipkart"},
            {"id": "myntra", "name": "Myntra"},
            {"id": "meesho", "name": "Meesho"},
            {"id": "blinkit", "name": "Blinkit"},
            {"id": "zepto", "name": "Zepto"},
            {"id": "instamart", "name": "Instamart"},
            {"id": "snapdeal", "name": "Snapdeal"},
            {"id": "ajio", "name": "AJIO"},
            {"id": "nykaa", "name": "Nykaa"},
        ]

    allowed_platform_ids = {p["id"] for p in platforms}
    requested_platform_ids = None
    if platforms_param:
        requested_platform_ids = [p.strip().lower() for p in platforms_param.split(",") if p.strip()]
        requested_platform_ids = [p for p in requested_platform_ids if p in allowed_platform_ids]
        if not requested_platform_ids:
            return jsonify({"error": "No valid platforms selected"}), 400

        platforms = [p for p in platforms if p["id"] in requested_platform_ids]

    # Use more upstream items so stricter filters (delivery/rating) still show results
    products = upstream_products[:40]

    results = []
    for platform in platforms:
        for p in products:
            pid = str(p.get("id") or "")
            seed_base = f"{country}|{query}|{postal_seed}|{platform['id']}|{pid}"

            # Convert-ish USD to INR with deterministic variance
            base_price = float(p.get("price", 0)) * 85
            price_jitter = _stable_int(seed_base + "|price", 300)
            price = round(base_price + price_jitter)

            # DummyJSON ratings vary a lot; for a better demo experience we keep ratings mostly in a realistic band.
            base_rating = max(float(p.get("rating") or 3.8), 3.7)
            # Deterministic jitter with upward bias: -0.1 .. +0.6
            rating_jitter = (_stable_int(seed_base + "|rating", 8) - 1) / 10
            rating = max(1.0, min(5.0, base_rating + rating_jitter))

            stock = int(p.get("stock") or 100)
            reviews_multiplier = 20 + _stable_int(seed_base + "|reviews", 150)
            reviews = max(10, stock * reviews_multiplier)

            fast = platform["id"] in ("blinkit", "zepto", "instamart")
            if fast:
                max_days = max(2, deliver_within)
                delivery_days = 1 + _stable_int(seed_base + "|delivery", max_days)  # 1..max_days
            else:
                # Non-instant platforms still can deliver quickly sometimes.
                max_days = max(7, deliver_within + 4)
                delivery_days = 1 + _stable_int(seed_base + "|delivery", max_days)  # 1..max_days

            results.append(
                {
                    "id": f"{platform['id']}-{p.get('id')}",
                    "platformId": platform["id"],
                    "platformName": platform["name"],
                    "title": str(p.get("title") or query),
                    "price": int(price),
                    "rating": round(rating, 1),
                    "reviews": int(reviews),
                    "deliveryDays": int(delivery_days),
                    "image": p.get("thumbnail"),
                    "url": platform_search_url(platform["id"], str(p.get("title") or query)),
                }
            )

    results = [x for x in results if x["deliveryDays"] <= deliver_within and x["rating"] >= min_rating]

    sorters = {
        "priceAsc": lambda a: (a["price"], a["deliveryDays"]),
        "priceDesc": lambda a: (-a["price"], a["deliveryDays"]),
        "ratingDesc": lambda a: (-a["rating"], a["price"]),
        "reviewsDesc": lambda a: (-a["reviews"], a["price"]),
        "deliverySoon": lambda a: (a["deliveryDays"], a["price"]),
    }

    key_fn = sorters.get(sort, sorters["priceAsc"])
    results.sort(key=key_fn)

    return jsonify(
        {
            "query": query,
            "country": country,
            "pincode": pincode,
            "deliverWithin": deliver_within,
            "minRating": min_rating,
            "sort": sort,
            "platforms": [p["id"] for p in platforms],
            "results": results,
        }
    )


@app.route("/", defaults={"path": "index.html"})
@app.route("/<path:path>")
def serve_static(path: str):
    # Prevent API shadowing
    if path.startswith("api/"):
        return jsonify({"error": "Not found"}), 404

    full = BASE_DIR / path
    if full.is_dir():
        full = full / "index.html"
        path = str(Path(path) / "index.html")

    if not full.exists():
        return jsonify({"error": "Not found"}), 404

    resp = send_from_directory(BASE_DIR, path)
    # Dev-friendly: avoid stale JS/CSS after edits.
    resp.headers["Cache-Control"] = "no-store"
    return resp


if __name__ == "__main__":
    _ensure_data_files()
    debug = os.environ.get("BUYWISE_DEBUG", "").strip() == "1"
    print(f"BUYWISE running on http://localhost:{APP_PORT}")
    app.run(host="0.0.0.0", port=APP_PORT, debug=debug, use_reloader=debug)
