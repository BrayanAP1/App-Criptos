import snapshot from "./market-data.json";
import oneDay from "./chart-1D.json";
import sevenDays from "./chart-7D.json";
import oneMonth from "./chart-1M.json";
import oneYear from "./chart-1Y.json";
import allTime from "./chart-ALL.json";

export const { coins, metrics, trending, snapshotAt } = snapshot;
const visitedRanks = new Map(
  (snapshot.mostVisitedIds || []).map((id, index) => [id, index]),
);
export const stablecoins = new Set([
  "USDT",
  "USDC",
  "DAI",
  "USDe",
  "USD1",
  "PYUSD",
  "USDD",
  "USDG",
  "RLUSD",
  "TUSD",
  "USDS",
  "FDUSD",
  "USDF",
  "USDf",
  "U",
]);
export const currencyRates = {
  USD: 1,
  EUR: 0.95,
  GBP: 0.79,
  COP: 4350,
  BTC: 1 / coins[0].price,
};

export function formatPrice(value, currency = "USD") {
  const amount = Number(value || 0) * currencyRates[currency];
  if (currency === "BTC")
    return `${amount.toLocaleString("en-US", { maximumFractionDigits: 8 })} BTC`;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: amount >= 1 ? 2 : 0,
    maximumFractionDigits:
      amount === 0 ? 2 : amount >= 1 ? 2 : amount >= 0.01 ? 4 : 8,
  }).format(amount);
}

export function compact(value, digits = 2) {
  if (!Number.isFinite(Number(value))) return "—";
  const number = Number(value);
  for (const [unit, divisor] of [
    ["T", 1e12],
    ["B", 1e9],
    ["M", 1e6],
    ["K", 1e3],
  ]) {
    if (Math.abs(number) >= divisor)
      return `${(number / divisor).toFixed(digits).replace(/\.00$/, "")}${unit}`;
  }
  return number.toLocaleString("en-US", { maximumFractionDigits: digits });
}

export function filterAndSort(
  items,
  {
    query = "",
    category = "Top",
    watchlist = [],
    minCap = 0,
    direction = "asc",
    sort = "rank",
  } = {},
) {
  let result = items.filter(
    (c) =>
      `${c.name} ${c.symbol}`.toLowerCase().includes(query.toLowerCase()) &&
      c.marketCap >= minCap,
  );
  if (category === "Watchlist")
    result = result.filter((c) => watchlist.includes(c.id));
  if (category === "Stablecoins")
    result = result.filter((c) => stablecoins.has(c.symbol));
  if (category === "Gainers") result = result.filter((c) => c.change24h > 0);
  if (category === "Losers") result = result.filter((c) => c.change24h < 0);
  if (category === "DeFi")
    result = result.filter((c) =>
      [
        "UNI",
        "AAVE",
        "LINK",
        "HYPE",
        "MORPHO",
        "JUP",
        "CAKE",
        "INJ",
        "ENA",
      ].includes(c.symbol),
    );
  if (category === "Memes")
    result = result.filter((c) =>
      ["DOGE", "SHIB", "PEPE", "BONK", "FLOKI", "PUMP"].includes(c.symbol),
    );
  if (category === "RWA")
    result = result.filter((c) =>
      ["LINK", "ONDO", "XAUt", "PAXG", "CC"].includes(c.symbol),
    );
  if (category === "Trending")
    result = result.filter((c) => !stablecoins.has(c.symbol));
  if (category === "Most Visited")
    result = result.filter((c) => visitedRanks.has(c.id));
  return [...result].sort((a, b) => {
    if (category === "Gainers" && sort === "rank")
      return b.change24h - a.change24h;
    if (category === "Losers" && sort === "rank")
      return a.change24h - b.change24h;
    if (category === "Trending" && sort === "rank")
      return b.volume / b.marketCap - a.volume / a.marketCap;
    if (category === "New" && sort === "rank")
      return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
    if (category === "Most Visited" && sort === "rank")
      return visitedRanks.get(a.id) - visitedRanks.get(b.id);
    return (
      (typeof a[sort] === "string"
        ? a[sort].localeCompare(b[sort])
        : (a[sort] || 0) - (b[sort] || 0)) * (direction === "asc" ? 1 : -1)
    );
  });
}

const historical = {
  "1D": oneDay,
  "7D": sevenDays,
  "1M": oneMonth,
  "1Y": oneYear,
  All: allTime,
};

export function chartSeries(coin, range = "1D") {
  const entries = Object.entries(historical[range] || oneDay)
    .map(([time, point]) => ({
      time: Number(time) * 1000,
      price: point.v[0],
      volume: point.v[1],
      marketCap: point.v[2],
    }))
    .filter((p) => Number.isFinite(p.price));
  // Bitcoin uses the public historical snapshot. Other coins use a deterministic
  // sample curve, scaled to their own snapshot price, not a claimed market history.
  if (coin.id === 1) return entries;
  const last = entries.at(-1).price;
  return entries.map((point, index) => {
    const price =
      coin.price *
      (point.price / last) *
      (1 + Math.sin(index * 0.19 + coin.id) * 0.004);
    return {
      ...point,
      price,
      marketCap: price * coin.supply,
      volume: point.volume * (coin.volume / coins[0].volume),
    };
  });
}

export function chartGeometry(points, width = 880, height = 340) {
  const prices = points.map((p) => p.price);
  const min = Math.min(...prices),
    max = Math.max(...prices);
  const padding = (max - min || max * 0.01 || 1) * 0.12;
  const low = min - padding,
    high = max + padding;
  const x = (index) => (index / Math.max(points.length - 1, 1)) * width;
  const y = (price) => height - ((price - low) / (high - low)) * height;
  const path = points
    .map(
      (point, index) =>
        `${index ? "L" : "M"}${x(index).toFixed(2)},${y(point.price).toFixed(2)}`,
    )
    .join(" ");
  return {
    low,
    high,
    x,
    y,
    path,
    area: `${path} L${width},${height} L0,${height} Z`,
  };
}

export function convertAmount(amount, price, direction = "coin") {
  if (!Number.isFinite(amount) || !Number.isFinite(price) || price <= 0)
    return 0;
  return direction === "coin" ? amount * price : amount / price;
}

export const exchanges = [
  {
    name: "Binance",
    id: 270,
    pair: "USDT",
    share: 18.62,
    score: "High",
    type: "CEX",
  },
  {
    name: "Coinbase Exchange",
    id: 89,
    pair: "USD",
    share: 12.14,
    score: "High",
    type: "CEX",
  },
  {
    name: "Bybit",
    id: 521,
    pair: "USDT",
    share: 9.72,
    score: "High",
    type: "CEX",
  },
  {
    name: "OKX",
    id: 294,
    pair: "USDT",
    share: 8.41,
    score: "High",
    type: "CEX",
  },
  {
    name: "Kraken",
    id: 24,
    pair: "USD",
    share: 6.83,
    score: "High",
    type: "CEX",
  },
  {
    name: "KuCoin",
    id: 311,
    pair: "USDT",
    share: 4.65,
    score: "High",
    type: "CEX",
  },
  {
    name: "Gate",
    id: 302,
    pair: "USDT",
    share: 3.71,
    score: "High",
    type: "CEX",
  },
  {
    name: "Uniswap v3",
    id: 1348,
    pair: "USDC",
    share: 2.13,
    score: "Moderate",
    type: "DEX",
  },
  {
    name: "PancakeSwap v3",
    id: 7001,
    pair: "USDT",
    share: 1.88,
    score: "Moderate",
    type: "DEX",
  },
  {
    name: "Bitget",
    id: 513,
    pair: "USDT",
    share: 1.72,
    score: "High",
    type: "CEX",
  },
];
