import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  createContext,
  useContext,
  useId,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Star,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ChevronLeft,
  X,
  Menu,
  Globe,
  SlidersHorizontal,
  Columns3,
  LayoutGrid,
  List,
  TrendingUp,
  TrendingDown,
  Flame,
  Clock,
  Eye,
  BarChart3,
  PieChart,
  Plus,
  Info,
  MoreHorizontal,
  ExternalLink,
  Link as LinkIcon,
  Copy,
  Check,
  Bell,
  Share2,
  Maximize2,
  Minimize2,
  CandlestickChart,
  LineChart,
  Download,
  Settings,
  Moon,
  Sun,
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  Send,
  ArrowUpDown,
  Wallet,
  CalendarDays,
  Sparkles,
  CircleHelp,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Layers,
  Bitcoin,
  Zap,
  ChevronsUpDown,
  Github,
  BookOpen,
  Mail,
} from "lucide-react";
import {
  coins,
  metrics,
  trending,
  snapshotAt,
  formatPrice,
  compact,
  filterAndSort,
  chartSeries,
  chartGeometry,
  convertAmount,
  exchanges,
  currencyRates,
} from "./market";
import "./styles.css";

const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored === null ? initial : JSON.parse(stored);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage may be unavailable */
    }
  }, [key, value]);
  return [value, setValue];
}

function navigate(to) {
  history.pushState({}, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0 });
}

function Link({ to, children, className = "", ...props }) {
  return (
    <a
      href={to}
      className={className}
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        if (
          !event.defaultPrevented &&
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          to.startsWith("/")
        ) {
          event.preventDefault();
          navigate(to);
        }
      }}
    >
      {children}
    </a>
  );
}

function IconButton({ icon: Icon, label, children, className = "", ...props }) {
  return (
    <button
      className={`icon-button ${className}`}
      type="button"
      aria-label={label}
      title={label}
      {...props}
    >
      {Icon && <Icon size={18} strokeWidth={1.8} />}
      {children}
    </button>
  );
}

function Change({ value = 0, suffix = "", className = "" }) {
  return (
    <span
      className={`change ${value < 0 ? "negative" : "positive"} ${className}`}
    >
      <span className={`caret ${value < 0 ? "down" : "up"}`} />
      {Math.abs(value).toFixed(2)}%{suffix}
    </span>
  );
}

function CoinIcon({ coin, size = 24 }) {
  const [error, setError] = useState(false);
  useEffect(() => setError(false), [coin.id]);
  return error ? (
    <span className="coin-fallback" style={{ width: size, height: size }}>
      {coin.symbol.slice(0, 1)}
    </span>
  ) : (
    <img
      className="coin-logo"
      src={`/assets/coins/${coin.id}.png`}
      width={size}
      height={size}
      alt={`${coin.name} logo`}
      loading="lazy"
      onError={() => setError(true)}
    />
  );
}

function WatchStar({ coin, small = false }) {
  const { watchlist, toggleWatch } = useApp();
  const active = watchlist.includes(coin.id);
  return (
    <button
      type="button"
      className={`watch-star ${active ? "saved" : ""} ${small ? "small" : ""}`}
      aria-label={`${active ? "Remove" : "Add"} ${coin.name} ${active ? "from" : "to"} watchlist`}
      aria-pressed={active}
      onClick={(e) => {
        e.stopPropagation();
        toggleWatch(coin.id);
      }}
      title={active ? "Remove from watchlist" : "Add to watchlist"}
    >
      <Star
        size={small ? 14 : 16}
        fill={active ? "currentColor" : "none"}
        strokeWidth={1.6}
      />
    </button>
  );
}

function Modal({ title, onClose, children, className = "" }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const previous = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      ref.current?.querySelectorAll(
        'button:not(:disabled), a[href], input, select, textarea, [tabindex="0"]',
      );
    focusables()?.[0]?.focus();
    const handle = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const list = focusables();
        if (!list?.length) return;
        const first = list[0],
          last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handle);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", handle);
      previous?.focus();
    };
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        ref={ref}
        className={`modal ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
      >
        <div className="modal-heading">
          <h2 id={id}>{title}</h2>
          <IconButton icon={X} label="Close dialog" onClick={onClose} />
        </div>
        {children}
      </section>
    </div>
  );
}

function Header() {
  const { setModal, theme, setTheme, currency } = useApp();
  const [mobile, setMobile] = useState(false);
  const menus = [
    [
      "Markets",
      [
        [
          "Cryptocurrencies",
          [
            ["Ranking", "/"],
            ["Categories", "/cryptocurrency-category/"],
            ["Trending", "/trending-cryptocurrencies/"],
            ["Gainers & Losers", "/gainers-losers/"],
            ["Recently Added", "/new/"],
            ["Most Visited", "/most-viewed-pages/"],
          ],
        ],
        [
          "Your crypto",
          [
            ["Watchlist", "/watchlist/"],
            ["Portfolio", "/portfolio-tracker/"],
          ],
        ],
      ],
    ],
    [
      "Dashboards",
      [
        [
          "Market insights",
          [
            ["Market Overview", "/charts/"],
            ["Fear and Greed Index", "/charts/#fear-greed"],
            ["Bitcoin Dominance", "/charts/#dominance"],
            ["CoinMarketCap 20 Index", "/charts/#cmc20"],
          ],
        ],
      ],
    ],
    [
      "DexScan",
      [
        [
          "Explore",
          [
            ["Trending Tokens", "/trending-cryptocurrencies/"],
            ["New Tokens", "/new/"],
            ["Top Gainers", "/gainers-losers/"],
          ],
        ],
      ],
    ],
    [
      "Exchanges",
      [
        [
          "Centralized Exchanges",
          [
            ["Spot", "/rankings/exchanges/"],
            ["Derivatives", "/rankings/exchanges/"],
          ],
        ],
        ["Decentralized Exchanges", [["Spot", "/rankings/exchanges/dex/"]]],
      ],
    ],
    [
      "Pulse",
      [
        [
          "Community",
          [
            ["Feeds", "/community/"],
            ["Topics", "/community/"],
            ["News", "/headlines/news/"],
          ],
        ],
      ],
    ],
    [
      "API",
      [
        [
          "CoinMarketCap API",
          [
            ["API overview", "https://coinmarketcap.com/api/"],
            [
              "Documentation",
              "https://coinmarketcap.com/api/documentation/v1/",
            ],
          ],
        ],
      ],
    ],
  ];
  return (
    <header className="global-header">
      <div className="header-left">
        <Link to="/" className="brand" aria-label="CoinMarketCap home">
          <img
            src="/assets/cmc-logo.svg"
            width="168"
            height="29"
            alt="CoinMarketCap"
          />
        </Link>
        <nav
          className={`primary-nav ${mobile ? "mobile-open" : ""}`}
          aria-label="Main navigation"
        >
          {menus.map(([name, groups]) => (
            <div className="nav-dropdown" key={name}>
              <button className="nav-trigger" type="button">
                {name}
                <ChevronDown size={12} />
              </button>
              <div className="mega-menu">
                {groups.map(([title, links]) => (
                  <div key={title}>
                    <h4>{title}</h4>
                    {links.map(([label, to]) =>
                      to.startsWith("http") ? (
                        <a
                          key={label}
                          href={to}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {label}
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <Link
                          key={label}
                          to={to}
                          onClick={() => setMobile(false)}
                        >
                          {label}
                        </Link>
                      ),
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>
      <div className="header-right">
        <Link className="header-shortcut" to="/watchlist/">
          <Star size={15} />
          Watchlist
        </Link>
        <Link className="header-shortcut" to="/portfolio-tracker/">
          <PieChart size={15} />
          Portfolio
        </Link>
        <button
          className="search-trigger"
          onClick={() => setModal("search")}
          aria-label="Search cryptocurrencies"
        >
          <Search size={17} />
          <span>Search</span>
          <kbd>/</kbd>
        </button>
        <button className="login-button" onClick={() => setModal("login")}>
          Log In
        </button>
        <IconButton
          icon={theme === "dark" ? Sun : Moon}
          label="Toggle color theme"
          className="theme-button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        />
        <button
          className="currency-button"
          onClick={() => setModal("settings")}
        >
          {currency}
          <ChevronDown size={12} />
        </button>
        <IconButton
          icon={Menu}
          label="Toggle navigation"
          className="mobile-menu-button"
          aria-expanded={mobile}
          onClick={() => setMobile(!mobile)}
        />
      </div>
    </header>
  );
}

function StatsBar() {
  return (
    <div className="bottom-stats">
      <div className="bottom-stats-items">
        <span>
          Cryptos: <b>67.02M</b>
        </span>
        <span>
          Exchanges: <b>989</b>
        </span>
        <span>
          Market Cap: <b>${compact(metrics.marketCap)}</b>{" "}
          <Change value={metrics.marketCapChange} />
        </span>
        <span>
          24h Vol: <b>${compact(metrics.totalVol)}</b>{" "}
          <Change value={metrics.totalVolChange} />
        </span>
        <span>
          Dominance:{" "}
          <b>
            BTC: {metrics.btcDominance.toFixed(1)}% ETH:{" "}
            {metrics.ethDominance.toFixed(1)}%
          </b>
        </span>
        <span>
          <Zap size={12} /> ETH Gas: <b>0.24 Gwei</b>
        </span>
        <span>
          Fear & Greed: <b>11/100</b>
        </span>
      </div>
      <a
        href="https://coinmarketcap.com/request/"
        target="_blank"
        rel="noreferrer"
      >
        Get listed
      </a>
      <a href="https://coinmarketcap.com/api/" target="_blank" rel="noreferrer">
        API
      </a>
    </div>
  );
}

function MiniChart({ coin, className = "" }) {
  const [error, setError] = useState(false);
  return error ? (
    <svg
      className={`mini-chart ${className}`}
      viewBox="0 0 120 40"
      aria-label="Sample price trend"
    >
      <path
        d="M0 26 L8 23 14 28 21 18 28 24 35 13 42 16 50 9 57 17 63 13 70 23 77 17 84 22 91 10 98 13 106 7 113 9 120 4"
        stroke={coin.change7d < 0 ? "#EA3943" : "#16C784"}
        fill="none"
        strokeWidth="1.6"
      />
    </svg>
  ) : (
    <img
      className={`mini-chart ${className}`}
      src={`/assets/sparklines/${coin.id}.svg`}
      alt={`${coin.name} seven-day price chart`}
      loading="lazy"
      onError={() => setError(true)}
    />
  );
}

function Gauge({ value = 11, small = false }) {
  const rotation = -90 + value * 1.8;
  return (
    <div className={`gauge ${small ? "small-gauge" : ""}`}>
      <svg
        viewBox="0 0 180 102"
        role="img"
        aria-label={`Fear and Greed Index: ${value} out of 100, extreme fear`}
      >
        <path
          d="M15 88 A75 75 0 0 1 165 88"
          pathLength="100"
          stroke="#ea3943"
          strokeWidth="13"
          fill="none"
          strokeDasharray="18 82"
        />
        <path
          d="M15 88 A75 75 0 0 1 165 88"
          pathLength="100"
          stroke="#f48e5a"
          strokeWidth="13"
          fill="none"
          strokeDasharray="18 82"
          strokeDashoffset="-21"
        />
        <path
          d="M15 88 A75 75 0 0 1 165 88"
          pathLength="100"
          stroke="#f6d66f"
          strokeWidth="13"
          fill="none"
          strokeDasharray="18 82"
          strokeDashoffset="-42"
        />
        <path
          d="M15 88 A75 75 0 0 1 165 88"
          pathLength="100"
          stroke="#b7d978"
          strokeWidth="13"
          fill="none"
          strokeDasharray="18 82"
          strokeDashoffset="-63"
        />
        <path
          d="M15 88 A75 75 0 0 1 165 88"
          pathLength="100"
          stroke="#16c784"
          strokeWidth="13"
          fill="none"
          strokeDasharray="16 84"
          strokeDashoffset="-84"
        />
        <g transform={`rotate(${rotation} 90 88)`}>
          <circle
            cx="90"
            cy="13"
            r="6"
            fill="var(--text)"
            stroke="var(--surface)"
            strokeWidth="3"
          />
        </g>
        <text x="90" y="71" textAnchor="middle" className="gauge-value">
          {value}
        </text>
        <text x="90" y="91" textAnchor="middle" className="gauge-label">
          Extreme fear
        </text>
      </svg>
    </div>
  );
}

function MarketHighlights() {
  const [trendingTab, setTrendingTab] = useState("Coins");
  return (
    <section className="highlights" aria-label="Market highlights">
      <div className="highlight-card market-status">
        <div className="card-title">
          <Link to="/charts/">Market Status</Link>
          <ChevronRight size={15} />
        </div>
        <div className="market-status-main">
          <div>
            <span className="muted tiny">Fear & Greed</span>
            <Gauge />
          </div>
          <div className="market-summary">
            <Link to="/charts/">
              <span>Market Cap</span>
              <b>${compact(metrics.marketCap)}</b>
              <Change value={metrics.marketCapChange} />
            </Link>
            <Link to="/charts/#cmc20">
              <span>CMC20</span>
              <b>$124.99</b>
              <Change value={1.21} />
            </Link>
          </div>
        </div>
        <div className="market-status-bottom">
          <Link to="/charts/#altcoin">
            <span>Altcoin Season</span>
            <b>
              61<span className="tiny muted"> /100</span>
            </b>
            <div className="season-track">
              <i />
            </div>
          </Link>
          <Link to="/charts/#etf">
            <span>
              ETF Flows <span className="badge">+4</span>
            </span>
            <b className="negative">−$517.86M</b>
            <span className="muted tiny">Nov 26, 2026</span>
          </Link>
        </div>
      </div>
      <div className="highlight-card trending-card">
        <div className="card-title">
          <button
            className="card-title-button"
            onClick={() =>
              setTrendingTab(trendingTab === "Coins" ? "Stonks" : "Coins")
            }
          >
            Trending {trendingTab}
            <ChevronsUpDown size={13} />
          </button>
          <Link
            to="/trending-cryptocurrencies/"
            aria-label="View trending coins"
          >
            <ChevronRight size={15} />
          </Link>
        </div>
        <div className="trending-list">
          {(trendingTab === "Coins"
            ? trending
            : [...coins].sort((a, b) => b.change24h - a.change24h).slice(0, 5)
          ).map((coin, index) => (
            <Link
              className="trending-row"
              to={`/currencies/${coin.slug}/`}
              key={coin.id}
            >
              <span className="trend-rank">{index + 1}</span>
              <CoinIcon coin={coin} size={20} />
              <strong>{coin.symbol}</strong>
              <span className="trending-price">{formatPrice(coin.price)}</span>
              <Change value={coin.change ?? coin.change24h} />
            </Link>
          ))}
        </div>
      </div>
      <div className="highlight-card derivatives-card">
        <div className="card-title">
          <Link to="/charts/#derivatives">Derivatives</Link>
          <ChevronRight size={15} />
        </div>
        <span className="tiny muted liquidation-label">
          All Liquidations (24h)
        </span>
        <div className="liquidation-total">$234.83M</div>
        <div className="liquidation-bar">
          <i />
          <i />
        </div>
        <div className="long-short">
          <span>
            <i className="legend-dot green" />
            Long <b>$75.45M</b>
          </span>
          <span>
            <i className="legend-dot red" />
            Short <b>$159.37M</b>
          </span>
        </div>
        <div className="derivative-row">
          <span className="muted">Open Interest</span>
          <b>$263.9B</b>
          <Change value={-8.68} />
        </div>
        <div className="derivative-row">
          <span className="muted">Volume (24h)</span>
          <b>$581.96B</b>
          <Change value={-30.43} />
        </div>
      </div>
      <div className="highlight-card promotion-card">
        <div className="promo-top">
          <span className="ai-mark">
            <Sparkles size={17} />
            CMC AI
          </span>
          <span className="promo-badge">BLACK FRIDAY</span>
        </div>
        <h3>
          The market moves.
          <br />
          Stay one step ahead.
        </h3>
        <p>Your crypto edge, powered by AI.</p>
        <a
          href="https://coinmarketcap.com/ai/"
          target="_blank"
          rel="noreferrer"
          className="promo-button"
        >
          Explore CMC AI <ChevronRight size={14} />
        </a>
        <div className="promo-orbit orbit-one" />
        <div className="promo-orbit orbit-two" />
      </div>
    </section>
  );
}

const homeTabs = [
  ["Top", LayoutGrid, "/"],
  ["Trending", Flame, "/trending-cryptocurrencies/"],
  ["Watchlist", Star, "/watchlist/"],
  ["Stonks", TrendingUp, "/?category=Stonks"],
  ["RWA", Layers, "/?category=RWA"],
  ["Derivatives", BarChart3, "/charts/#derivatives"],
  ["Prediction Markets", PieChart, "/?category=Prediction%20Markets"],
  ["Most Visited", Eye, "/most-viewed-pages/"],
  ["New", Clock, "/new/"],
  ["Gainers", TrendingUp, "/gainers-losers/"],
];

function TopicBar() {
  const { setModal } = useApp();
  return (
    <div className="topic-bar">
      <span className="topic-pill">
        <Flame size={14} />
        Topic
      </span>
      <a
        href="https://coinmarketcap.com/headlines/news/"
        target="_blank"
        rel="noreferrer"
      >
        Worst BTC ETF month ever: $5.39B dump <span>📉</span>
        <ChevronRight size={14} />
      </a>
      <span className="topic-divider" />
      <span className="new-badge">New</span>
      <a
        href="https://coinmarketcap.com/charts/"
        target="_blank"
        rel="noreferrer"
      >
        Try Agentic Charts <Sparkles size={14} />
      </a>
      <button onClick={() => setModal("alert")} className="topic-alert">
        <Bell size={14} />
        Add AI alert
      </button>
    </div>
  );
}

function CryptoTable({ category = "Top", standalone = false, query = "" }) {
  const { watchlist, currency, setModal } = useApp();
  const [sort, setSort] = useState("rank");
  const [direction, setDirection] = useState("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [minCap, setMinCap] = useState(0);
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [view, setView] = useState("table");
  const [columns, setColumns] = useStored("cmc-columns", [
    "change1h",
    "change24h",
    "change7d",
    "marketCap",
    "volume",
    "supply",
    "sentiment",
    "chart",
  ]);
  const items = useMemo(
    () =>
      filterAndSort(coins, {
        category: filterCategory === "All" ? category : filterCategory,
        watchlist,
        query,
        minCap,
        sort,
        direction,
      }),
    [category, filterCategory, watchlist, query, minCap, sort, direction],
  );
  const totalPages = Math.ceil(items.length / pageSize);
  useEffect(() => {
    setPage(1);
  }, [category, filterCategory, query, minCap, pageSize]);
  const safePage = Math.max(1, Math.min(page, totalPages || 1));
  const displayed = items.slice((safePage - 1) * pageSize, safePage * pageSize);
  const columnDefs = [
    ["change1h", "1h %"],
    ["change24h", "24h %"],
    ["change7d", "7d %"],
    ["marketCap", "Market Cap"],
    ["volume", "Volume(24h)"],
    ["supply", "Circulating Supply"],
    ["sentiment", "Sentiment"],
    ["chart", "7d Price%"],
  ];
  function sortBy(key) {
    if (sort === key) setDirection(direction === "asc" ? "desc" : "asc");
    else {
      setSort(key);
      setDirection(key === "name" || key === "rank" ? "asc" : "desc");
    }
  }
  function exportCsv() {
    const rows = [
      [
        "Rank",
        "Name",
        "Symbol",
        "Price USD",
        "1h %",
        "24h %",
        "7d %",
        "Market Cap USD",
        "24h Volume USD",
        "Circulating Supply",
      ],
      ...items.map((c) => [
        c.rank,
        c.name,
        c.symbol,
        c.price,
        c.change1h,
        c.change24h,
        c.change7d,
        c.marketCap,
        c.volume,
        c.supply,
      ]),
    ];
    const blob = new Blob(
      [
        rows
          .map((row) =>
            row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","),
          )
          .join("\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "crypto-market-snapshot.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section
      className={`crypto-table-section ${standalone ? "standalone-table" : ""}`}
      aria-label="Cryptocurrency prices"
    >
      <div className="table-controls">
        <div className="table-control-left">
          <div className="network-select">
            <Globe size={15} />
            <select
              aria-label="Filter cryptocurrency category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              {[
                "All",
                "Stablecoins",
                "DeFi",
                "Memes",
                "RWA",
                "Gainers",
                "Losers",
              ].map((v) => (
                <option key={v} value={v}>
                  {v === "All" ? "All Networks" : v}
                </option>
              ))}
            </select>
            <ChevronDown size={13} />
          </div>
          {minCap > 0 && (
            <button className="filter-chip" onClick={() => setMinCap(0)}>
              Cap ≥ ${compact(minCap)} <X size={12} />
            </button>
          )}
          <span
            className="dataset-note"
            title={`Public market snapshot: ${snapshotAt}`}
          >
            Market snapshot
          </span>
        </div>
        <div className="table-control-right">
          <button
            className={`soft-button ${filterOpen ? "selected" : ""}`}
            onClick={() => setFilterOpen(!filterOpen)}
          >
            <SlidersHorizontal size={14} />
            Filters{minCap > 0 && <span className="count-dot">1</span>}
          </button>
          <button className="soft-button" onClick={() => setColumnsOpen(true)}>
            <Columns3 size={14} />
            Columns
          </button>
          <div className="view-toggle">
            <IconButton
              icon={List}
              label="Table view"
              className={view === "table" ? "active" : ""}
              onClick={() => setView("table")}
            />
            <IconButton
              icon={LayoutGrid}
              label="Grid view"
              className={view === "grid" ? "active" : ""}
              onClick={() => setView("grid")}
            />
          </div>
          <IconButton
            icon={Download}
            label="Download market snapshot as CSV"
            onClick={exportCsv}
          />
        </div>
      </div>
      {filterOpen && (
        <div className="filter-panel">
          <label>
            Minimum market cap{" "}
            <select
              value={minCap}
              onChange={(e) => setMinCap(Number(e.target.value))}
            >
              <option value={0}>Any</option>
              <option value={1e9}>$1 billion</option>
              <option value={1e10}>$10 billion</option>
              <option value={1e11}>$100 billion</option>
            </select>
          </label>
          <button
            className="text-button"
            onClick={() => {
              setMinCap(0);
              setFilterCategory("All");
            }}
          >
            Reset filters
          </button>
          <button
            className="primary-button"
            onClick={() => setFilterOpen(false)}
          >
            Apply
          </button>
        </div>
      )}
      {view === "table" ? (
        <div className="table-scroll">
          <table className="crypto-table">
            <thead>
              <tr>
                <th className="star-cell" />
                <th className="rank-cell">
                  <button onClick={() => sortBy("rank")}>
                    #{sort === "rank" && <ChevronDown size={10} />}
                  </button>
                </th>
                <th className="name-cell">
                  <button onClick={() => sortBy("name")}>
                    Name{sort === "name" && <ChevronDown size={10} />}
                  </button>
                </th>
                <th>
                  <button onClick={() => sortBy("price")}>Price</button>
                </th>
                {columnDefs
                  .filter(([key]) => columns.includes(key))
                  .map(([key, label]) => (
                    <th key={key}>
                      <button
                        onClick={() =>
                          !["chart", "sentiment"].includes(key) && sortBy(key)
                        }
                      >
                        {label}
                        {sort === key &&
                          (direction === "asc" ? (
                            <ChevronUp size={10} />
                          ) : (
                            <ChevronDown size={10} />
                          ))}
                        {["marketCap", "volume", "supply"].includes(key) && (
                          <Info size={11} className="muted" />
                        )}
                      </button>
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map((coin) => (
                <tr key={coin.id}>
                  <td className="star-cell">
                    <WatchStar coin={coin} />
                  </td>
                  <td className="rank-cell">{coin.rank}</td>
                  <td className="name-cell">
                    <Link
                      to={`/currencies/${coin.slug}/`}
                      className="coin-name"
                    >
                      <CoinIcon coin={coin} />
                      <span className="coin-name-text">
                        <strong>{coin.name}</strong>
                        <span className="symbol">{coin.symbol}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="price-cell">
                    <Link to={`/currencies/${coin.slug}/`}>
                      {formatPrice(coin.price, currency)}
                    </Link>
                  </td>
                  {columns.includes("change1h") && (
                    <td>
                      <Change value={coin.change1h} />
                    </td>
                  )}
                  {columns.includes("change24h") && (
                    <td>
                      <Change value={coin.change24h} />
                    </td>
                  )}
                  {columns.includes("change7d") && (
                    <td>
                      <Change value={coin.change7d} />
                    </td>
                  )}
                  {columns.includes("marketCap") && (
                    <td title={formatPrice(coin.marketCap, currency)}>
                      {currency === "USD"
                        ? `$${compact(coin.marketCap)}`
                        : formatPrice(coin.marketCap, currency)}
                    </td>
                  )}
                  {columns.includes("volume") && (
                    <td>
                      <Link
                        to={`/currencies/${coin.slug}/#markets`}
                        className="volume-cell"
                      >
                        ${compact(coin.volume)}
                      </Link>
                    </td>
                  )}
                  {columns.includes("supply") && (
                    <td>
                      <div className="supply-cell">
                        <span>
                          {compact(coin.supply)} {coin.symbol}
                        </span>
                        {coin.maxSupply > 0 && (
                          <div className="supply-track">
                            <i
                              style={{
                                width: `${Math.min((coin.supply / coin.maxSupply) * 100, 100)}%`,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </td>
                  )}
                  {columns.includes("sentiment") && (
                    <td>
                      <div className="sentiment-cell">
                        Neutral
                        <div className="sentiment-track">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </div>
                      </div>
                    </td>
                  )}
                  {columns.includes("chart") && (
                    <td>
                      <Link to={`/currencies/${coin.slug}/`}>
                        <MiniChart coin={coin} />
                      </Link>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="coin-grid">
          {displayed.map((coin) => (
            <Link
              to={`/currencies/${coin.slug}/`}
              className="coin-grid-card"
              key={coin.id}
            >
              <div className="coin-grid-heading">
                <CoinIcon coin={coin} size={30} />
                <div>
                  <strong>{coin.name}</strong>
                  <span className="muted">{coin.symbol}</span>
                </div>
                <WatchStar coin={coin} />
              </div>
              <b className="coin-grid-price">
                {formatPrice(coin.price, currency)}
              </b>
              <Change value={coin.change24h} />
              <MiniChart coin={coin} />
              <div className="coin-grid-stats">
                <span>
                  Market cap <b>${compact(coin.marketCap)}</b>
                </span>
                <span>
                  Volume <b>${compact(coin.volume)}</b>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
      {!items.length && (
        <div className="empty-state">
          <Star size={36} />
          <h3>
            {category === "Watchlist"
              ? "Your watchlist starts here"
              : "No cryptocurrencies found"}
          </h3>
          <p>
            {category === "Watchlist"
              ? "Tap the star next to any cryptocurrency to save it here."
              : "Try changing your search or filters."}
          </p>
          <Link to="/" className="primary-button">
            Explore cryptocurrencies
          </Link>
        </div>
      )}
      <div className="table-footer">
        <span>
          Showing {items.length ? (safePage - 1) * pageSize + 1 : 0} –{" "}
          {Math.min(safePage * pageSize, items.length)} out of {items.length}
        </span>
        <div className="pagination">
          <IconButton
            icon={ChevronLeft}
            label="Previous page"
            disabled={safePage === 1}
            onClick={() => setPage(safePage - 1)}
          />
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className={p === safePage ? "active" : ""}
              aria-label={`Page ${p}`}
              aria-current={p === safePage ? "page" : undefined}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}
          <IconButton
            icon={ChevronRight}
            label="Next page"
            disabled={safePage >= totalPages}
            onClick={() => setPage(safePage + 1)}
          />
        </div>
        <label className="rows-select">
          Show rows{" "}
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
          >
            {[25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      {columnsOpen && (
        <Modal title="Customize columns" onClose={() => setColumnsOpen(false)}>
          <p className="muted">
            Choose the data you want to see in the market table.
          </p>
          <div className="column-options">
            {columnDefs.map(([key, label]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={columns.includes(key)}
                  onChange={() =>
                    setColumns(
                      columns.includes(key)
                        ? columns.filter((c) => c !== key)
                        : [...columns, key],
                    )
                  }
                />
                {label}
              </label>
            ))}
          </div>
          <button
            className="primary-button full-width"
            onClick={() => setColumnsOpen(false)}
          >
            Apply changes
          </button>
        </Modal>
      )}
    </section>
  );
}

function Home({ category = "Top" }) {
  const { watchlist, setModal } = useApp();
  const [showHighlights, setShowHighlights] = useStored("cmc-highlights", true);
  const unsupported = ["Stonks", "Prediction Markets"].includes(category);
  return (
    <>
      <main className="homepage">
        <div className="home-tabs">
          <nav aria-label="Market categories">
            {homeTabs.map(([label, Icon, to]) => (
              <Link
                key={label}
                to={to}
                className={category === label ? "active" : ""}
              >
                <Icon size={15} />
                {label}
                {label === "Watchlist" && watchlist.length > 0 && (
                  <span className="watch-count">{watchlist.length}</span>
                )}
              </Link>
            ))}
            <div className="more-categories">
              <button>
                More
                <ChevronDown size={13} />
              </button>
              <div>
                <Link to="/?category=Stablecoins">Stablecoins</Link>
                <Link to="/?category=DeFi">DeFi</Link>
                <Link to="/?category=Memes">Memes</Link>
                <Link to="/?category=Losers">Losers</Link>
              </div>
            </div>
          </nav>
          <button
            className="highlights-toggle"
            aria-pressed={showHighlights}
            onClick={() => setShowHighlights(!showHighlights)}
            title="Toggle highlights"
          >
            <span className="toggle-track">
              <i className={showHighlights ? "on" : ""} />
            </span>
            <span>Highlights</span>
          </button>
        </div>
        {showHighlights && <MarketHighlights />}
        {category === "Watchlist" ? (
          <div className="page-intro">
            <div>
              <h1>
                My First Watchlist{" "}
                <span className="muted tiny">{watchlist.length} coins</span>
              </h1>
              <p>Keep track of the cryptocurrencies that matter to you.</p>
            </div>
            <button
              className="primary-button"
              onClick={() => setModal("search")}
            >
              <Plus size={16} />
              Add coins
            </button>
          </div>
        ) : (
          <TopicBar />
        )}
        {unsupported ? (
          <div className="empty-state">
            <Layers size={38} />
            <h1>{category}</h1>
            <p>
              This asset class is not included in the local cryptocurrency
              snapshot.
            </p>
            <a
              href={`https://coinmarketcap.com/${category === "Stonks" ? "stonks/" : "prediction-markets/"}`}
              target="_blank"
              rel="noreferrer"
              className="primary-button"
            >
              Explore on CoinMarketCap <ExternalLink size={15} />
            </a>
          </div>
        ) : (
          <CryptoTable category={category} />
        )}
        <section className="home-description">
          <h1>Today's Cryptocurrency Prices by Market Cap</h1>
          <p>
            The global crypto market cap is <b>${compact(metrics.marketCap)}</b>
            , a <Change value={metrics.marketCapChange} /> increase over the
            last day.
          </p>
          <details>
            <summary>Read more</summary>
            <p>
              This local React application recreates the cryptocurrency market
              interface using a saved public market snapshot. Values do not
              update live. Explore the list, compare currencies, and open
              individual coin pages for more detail.
            </p>
          </details>
        </section>
      </main>
      <Newsletter />
      <Footer />
    </>
  );
}

function PriceChart({ coin }) {
  const { currency, notify, setModal } = useApp();
  const [range, setRange] = useState("1D");
  const [metric, setMetric] = useState("Price");
  const [style, setStyle] = useState("line");
  const [hover, setHover] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [compareId, setCompareId] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const chartId = useId().replaceAll(":", "");
  const series = useMemo(
    () =>
      chartSeries(coin, range).map((p) => ({
        ...p,
        price:
          metric === "Market cap"
            ? p.marketCap || p.price * coin.supply
            : p.price,
      })),
    [coin.id, range, metric],
  );
  const width = 880,
    height = 340;
  const geo = useMemo(() => chartGeometry(series, width, height), [series]);
  const first = series[0].price,
    last = series.at(-1).price;
  const color = last >= first ? "#16c784" : "#ea3943";
  const point = hover === null ? null : series[hover];
  const comparisonCoin = coins.find((c) => c.id === compareId);
  const comparison = useMemo(() => {
    if (!comparisonCoin) return null;
    const points = chartSeries(comparisonCoin, range);
    const base = points[0].price;
    return points.map((p) => ({
      ...p,
      price: (p.price / base) * series[0].price,
    }));
  }, [compareId, range, metric, coin.id]);
  const display = (p) =>
    metric === "Market cap" ? `$${compact(p)}` : formatPrice(p, currency);
  function mouseMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width),
    );
    setHover(Math.round(fraction * (series.length - 1)));
  }
  const ranges = ["1D", "7D", "1M", "1Y", "All"];
  const body = (
    <>
      <div className="chart-controls">
        <div className="segmented-control">
          {["Price", "Market cap"].map((v) => (
            <button
              className={metric === v ? "active" : ""}
              onClick={() => setMetric(v)}
              key={v}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="chart-tools">
          <div className="range-tabs">
            {ranges.map((r) => (
              <button
                key={r}
                className={range === r ? "active" : ""}
                onClick={() => {
                  setRange(r);
                  setHover(null);
                }}
              >
                {r}
              </button>
            ))}
          </div>
          <span className="vertical-divider" />
          <IconButton
            icon={CalendarDays}
            label="View full history"
            onClick={() => setRange("All")}
          />
          <IconButton
            icon={style === "line" ? CandlestickChart : LineChart}
            label={
              style === "line" ? "Switch to candle view" : "Switch to line view"
            }
            onClick={() => setStyle(style === "line" ? "candle" : "line")}
          />
          <IconButton
            icon={expanded ? Minimize2 : Maximize2}
            label={expanded ? "Exit full screen chart" : "Expand chart"}
            onClick={() => setExpanded(!expanded)}
          />
        </div>
      </div>
      <div className="chart-canvas">
        <div className="chart-y-labels">
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i}>
              {display(geo.high - ((geo.high - geo.low) * i) / 4)}
            </span>
          ))}
        </div>
        <div className="chart-plot" onMouseLeave={() => setHover(null)}>
          <svg
            viewBox={`0 0 ${width} ${height + 50}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={`${coin.name} ${range} ${metric.toLowerCase()} chart${coin.id !== 1 ? ", simulated sample" : ", public historical snapshot"}`}
            onMouseMove={mouseMove}
            onTouchMove={(e) =>
              e.touches[0] &&
              mouseMove({
                currentTarget: e.currentTarget,
                clientX: e.touches[0].clientX,
              })
            }
          >
            <defs>
              <linearGradient
                id={`chart-fill-${chartId}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={color} stopOpacity="0.15" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>
            {Array.from({ length: 5 }, (_, i) => (
              <line
                key={i}
                x1="0"
                y1={(i * height) / 4}
                x2={width}
                y2={(i * height) / 4}
                stroke="var(--border)"
                strokeDasharray="4 4"
              />
            ))}
            <line
              x1="0"
              y1={geo.y(first)}
              x2={width}
              y2={geo.y(first)}
              stroke="var(--muted)"
              strokeOpacity=".5"
              strokeDasharray="3 4"
            />
            {style === "line" ? (
              <>
                <path d={geo.area} fill={`url(#chart-fill-${chartId})`} />
                <path
                  d={geo.path}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                />
              </>
            ) : (
              series
                .filter((_, i) => i % Math.ceil(series.length / 65) === 0)
                .map((p, i, selected) => {
                  const prev = selected[Math.max(i - 1, 0)].price;
                  const x = (i / Math.max(selected.length - 1, 1)) * width;
                  const up = p.price >= prev;
                  return (
                    <g key={p.time} stroke={up ? "#16c784" : "#ea3943"}>
                      <line
                        x1={x}
                        y1={geo.y(Math.max(p.price, prev)) - 5}
                        x2={x}
                        y2={geo.y(Math.min(p.price, prev)) + 5}
                      />
                      <rect
                        x={x - 3}
                        y={Math.min(geo.y(p.price), geo.y(prev))}
                        width="6"
                        height={Math.max(
                          Math.abs(geo.y(p.price) - geo.y(prev)),
                          2,
                        )}
                        fill={up ? "#16c784" : "#ea3943"}
                      />
                    </g>
                  );
                })
            )}
            {series
              .filter((_, i) => i % 3 === 0)
              .map((p, i) => (
                <rect
                  key={p.time}
                  x={geo.x(i * 3)}
                  y={
                    height +
                    48 -
                    Math.max(
                      3,
                      ((p.volume || 1) /
                        Math.max(...series.map((x) => x.volume || 1))) *
                        32,
                    )
                  }
                  width={(width / series.length) * 2}
                  height={Math.max(
                    3,
                    ((p.volume || 1) /
                      Math.max(...series.map((x) => x.volume || 1))) *
                      32,
                  )}
                  fill="var(--chart-volume)"
                />
              ))}
            {comparison && (
              <path
                d={comparison
                  .map(
                    (p, i) =>
                      `${i ? "L" : "M"}${((i / (comparison.length - 1)) * width).toFixed(2)},${Math.max(0, Math.min(height, geo.y(p.price))).toFixed(2)}`,
                  )
                  .join(" ")}
                stroke="#3861fb"
                strokeWidth="1.5"
                strokeDasharray="5 3"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
            )}
            {point && (
              <>
                <line
                  x1={geo.x(hover)}
                  y1="0"
                  x2={geo.x(hover)}
                  y2={height + 50}
                  stroke="var(--muted)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="0"
                  y1={geo.y(point.price)}
                  x2={width}
                  y2={geo.y(point.price)}
                  stroke="var(--muted)"
                  strokeDasharray="4 4"
                />
                <circle
                  cx={geo.x(hover)}
                  cy={geo.y(point.price)}
                  r="4"
                  fill={color}
                  stroke="var(--surface)"
                  strokeWidth="2"
                />
              </>
            )}
          </svg>
          <div className="chart-watermark">
            <img src="/assets/cmc-logo.svg" alt="" />
          </div>
          {point && (
            <div
              className={`chart-tooltip ${hover / series.length > 0.55 ? "tooltip-left" : "tooltip-right"}`}
            >
              <span>
                {new Date(point.time).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  timeZone: "UTC",
                })}{" "}
                UTC
              </span>
              <div>
                <i className="legend-dot" style={{ background: color }} />
                {metric}
                <strong>{display(point.price)}</strong>
              </div>
              <div>
                Volume (24h)<strong>${compact(point.volume)}</strong>
              </div>
            </div>
          )}
          <span
            className="chart-last-price"
            style={{
              top: `${(geo.y(last) / (height + 50)) * 100}%`,
              background: color,
            }}
          >
            {display(last)}
          </span>
        </div>
        <div className="chart-x-labels">
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <span key={f}>
              {new Date(
                series[Math.round(f * (series.length - 1))].time,
              ).toLocaleString(
                "en-US",
                range === "1D"
                  ? { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }
                  : { month: "short", day: "numeric", timeZone: "UTC" },
              )}
            </span>
          ))}
        </div>
      </div>
      <div className="chart-range-preview">
        <svg viewBox="0 0 880 35" preserveAspectRatio="none">
          <path
            d={chartGeometry(series, 880, 30).path}
            stroke="var(--muted)"
            strokeWidth="1"
            fill="none"
          />
        </svg>
        <span className="range-handle left" />
        <span className="range-handle right" />
      </div>
      <div className="chart-footer">
        <span className="chart-source-label">
          {coin.id === 1 ? "Historical snapshot" : "Simulated chart"} · UTC
        </span>
        <button onClick={() => setCompareOpen(true)}>
          <Plus size={13} />
          {comparisonCoin ? `vs ${comparisonCoin.symbol}` : "Compare"}
        </button>
        <button
          onClick={() => {
            const blob = new Blob(
              [
                ["Time (UTC)", metric, "Volume (USD)"].join(",") +
                  "\n" +
                  series
                    .map(
                      (p) =>
                        `${new Date(p.time).toISOString()},${p.price},${p.volume}`,
                    )
                    .join("\n"),
              ],
              { type: "text/csv" },
            );
            const a = document.createElement("a");
            const url = URL.createObjectURL(blob);
            a.href = url;
            a.download = `${coin.slug}-${range}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            notify("Chart data downloaded");
          }}
        >
          <Download size={13} />
          Download
        </button>
      </div>
    </>
  );
  return (
    <section className={`price-chart ${expanded ? "chart-expanded" : ""}`}>
      {compareOpen && (
        <Modal
          title="Compare cryptocurrencies"
          onClose={() => setCompareOpen(false)}
        >
          <p className="muted">
            Compare relative performance from the beginning of the selected
            period. Other-coin histories are simulated sample curves.
          </p>
          <div className="comparison-choices">
            <button
              className="soft-button"
              onClick={() => {
                setCompareId(null);
                setCompareOpen(false);
              }}
            >
              No comparison
            </button>
            {coins
              .filter((c) => c.id !== coin.id)
              .slice(0, 12)
              .map((c) => (
                <button
                  key={c.id}
                  className={`comparison-choice ${compareId === c.id ? "selected" : ""}`}
                  onClick={() => {
                    setCompareId(c.id);
                    setCompareOpen(false);
                  }}
                >
                  <CoinIcon coin={c} />
                  <span>{c.name}</span>
                  <span className="muted">{c.symbol}</span>
                </button>
              ))}
          </div>
        </Modal>
      )}
      {expanded && (
        <div className="expanded-title">
          <CoinIcon coin={coin} />
          <h2>{coin.name} to USD Chart</h2>
        </div>
      )}
      {body}
    </section>
  );
}

function CoinStats({ coin }) {
  const { currency, setModal, notify, watchlist, toggleWatch } = useApp();
  const [amount, setAmount] = useState("1");
  const [usd, setUsd] = useState(String(coin.price.toFixed(2)));
  const [moreTags, setMoreTags] = useState(false);
  useEffect(() => {
    setAmount("1");
    setUsd(coin.price.toFixed(2));
  }, [coin.id]);
  const statCards = [
    ["Market cap", `$${compact(coin.marketCap)}`, coin.change24h],
    ["Volume (24h)", `$${compact(coin.volume)}`, -39.25],
    ["FDV", `$${compact(coin.price * (coin.maxSupply || coin.totalSupply))}`],
    [
      "Vol/Mkt Cap (24h)",
      `${((coin.volume / coin.marketCap) * 100).toFixed(2)}%`,
    ],
  ];
  return (
    <aside className="coin-sidebar">
      <div className="coin-sidebar-header">
        <div className="coin-title-row">
          <CoinIcon coin={coin} size={32} />
          <h1>
            {coin.name} <span className="muted">price</span>
            <span className="coin-symbol-label">{coin.symbol}</span>
          </h1>
          <span className="rank-badge">#{coin.rank}</span>
        </div>
        <div className="detail-price">{formatPrice(coin.price, currency)}</div>
        <div className="detail-price-change">
          <Change value={coin.change24h} />
          <span className="muted">(24h)</span>
          <IconButton
            icon={Share2}
            label="Copy page link"
            onClick={() => {
              navigator.clipboard
                ?.writeText(location.href)
                .then(() => notify("Link copied"))
                .catch(() =>
                  notify("Copy this page address from your browser"),
                );
            }}
          />
        </div>
        <div className="coin-action-row">
          <button
            className="watchlist-button"
            aria-pressed={watchlist.includes(coin.id)}
            onClick={() => toggleWatch(coin.id)}
          >
            <Star
              size={14}
              fill={watchlist.includes(coin.id) ? "#f5b97f" : "none"}
            />
            {watchlist.includes(coin.id)
              ? "In your watchlist"
              : "Add to watchlist"}{" "}
            <span className="muted">
              {coin.id === 1 ? "6.4M" : compact(coin.marketCap / 8e5)}
            </span>
          </button>
          <IconButton
            icon={Bell}
            label="Create price alert"
            onClick={() => setModal("alert", coin.id)}
          />
        </div>
      </div>
      <div className="coin-stats-content">
        <div className="stats-heading">
          <h2>{coin.name} statistics</h2>
          <Info size={14} className="muted" />
        </div>
        <div className="stats-mode">
          <span className="active">Spot</span>
          <a
            href="https://coinmarketcap.com/derivatives/"
            target="_blank"
            rel="noreferrer"
          >
            Derivatives
          </a>
        </div>
        <div className="stat-card-grid">
          {statCards.map(([label, value, change]) => (
            <div className="stat-card" key={label}>
              <span>
                {label}
                <Info size={11} />
              </span>
              <strong>{value}</strong>
              {change !== undefined && <Change value={change} />}
            </div>
          ))}
        </div>
        {coin.id === 1 && (
          <div className="treasury-stat">
            <span>
              Treasury holdings
              <Info size={12} />
            </span>
            <strong>
              1.36M BTC <ChevronRight size={12} />
            </strong>
          </div>
        )}
        <div className="supply-stat">
          <div>
            <span>
              Circulating supply
              <Info size={12} />
            </span>
            <strong>
              {compact(coin.supply)} {coin.symbol}
            </strong>
          </div>
          {coin.maxSupply > 0 && (
            <div className="supply-track">
              <i
                style={{
                  width: `${Math.min((coin.supply / coin.maxSupply) * 100, 100)}%`,
                }}
              />
            </div>
          )}
        </div>
        <div className="supply-stat">
          <div>
            <span>Total supply</span>
            <strong>
              {compact(coin.totalSupply)} {coin.symbol}
            </strong>
          </div>
        </div>
        <div className="supply-stat">
          <div>
            <span>Max. supply</span>
            <strong>
              {coin.maxSupply > 0
                ? `${compact(coin.maxSupply)} ${coin.symbol}`
                : "∞"}
            </strong>
          </div>
        </div>
        <div className="sidebar-links">
          <div>
            <span>Website</span>
            <a
              href={
                coin.id === 1
                  ? "https://bitcoin.org/"
                  : `https://coinmarketcap.com/currencies/${coin.slug}/#about`
              }
              target="_blank"
              rel="noreferrer"
            >
              <Globe size={13} />
              Website
              <ExternalLink size={11} />
            </a>
          </div>
          <div>
            <span>Socials</span>
            <a
              href={
                coin.id === 1
                  ? "https://github.com/bitcoin/bitcoin"
                  : `https://coinmarketcap.com/currencies/${coin.slug}/`
              }
              target="_blank"
              rel="noreferrer"
              aria-label={`${coin.name} community`}
            >
              <Github size={16} />
            </a>
            <a
              href={`https://www.reddit.com/search/?q=${encodeURIComponent(coin.name)}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`${coin.name} on Reddit`}
            >
              <MessageCircle size={16} />
            </a>
          </div>
          <div>
            <span>Rating (CertiK)</span>
            <strong>
              <ShieldCheck size={13} className="positive" />
              {coin.id === 1 ? "4.9" : "—"}{" "}
              <Star size={12} fill="currentColor" />
            </strong>
          </div>
          <div>
            <span>Explorers</span>
            <a
              href={
                coin.id === 1
                  ? "https://blockchain.info/"
                  : `https://coinmarketcap.com/currencies/${coin.slug}/`
              }
              target="_blank"
              rel="noreferrer"
            >
              {coin.id === 1 ? "blockchain.info" : "Blockchain explorer"}
              <ExternalLink size={11} />
            </a>
          </div>
          <div>
            <span>UCID</span>
            <span>
              {coin.id}
              <IconButton
                icon={Copy}
                label="Copy coin ID"
                onClick={() =>
                  navigator.clipboard
                    ?.writeText(String(coin.id))
                    .then(() => notify("Coin ID copied"))
                    .catch(() => notify(`Coin ID: ${coin.id}`))
                }
              />
            </span>
          </div>
        </div>
        <section className="converter">
          <h3>{coin.symbol} to USD converter</h3>
          <label>
            <span>
              <CoinIcon coin={coin} size={20} />
              {coin.symbol}
            </span>
            <input
              aria-label={`${coin.symbol} amount`}
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setUsd(
                  String(
                    convertAmount(Number(e.target.value), coin.price).toFixed(
                      2,
                    ),
                  ),
                );
              }}
            />
          </label>
          <label>
            <span className="muted">USD</span>
            <input
              aria-label="USD amount"
              type="number"
              min="0"
              step="any"
              value={usd}
              onChange={(e) => {
                setUsd(e.target.value);
                setAmount(
                  String(
                    convertAmount(Number(e.target.value), coin.price, "usd"),
                  ),
                );
              }}
            />
          </label>
        </section>
        <section className="price-performance">
          <div className="section-mini-heading">
            <h3>Price performance</h3>
            <span className="soft-label">24h</span>
          </div>
          <div className="high-low">
            <span>
              Low<strong>{formatPrice(coin.low24h)}</strong>
            </span>
            <span>
              High<strong>{formatPrice(coin.high24h)}</strong>
            </span>
          </div>
          <div className="performance-track">
            <i
              style={{
                left: `${Math.max(0, Math.min(100, ((coin.price - coin.low24h) / (coin.high24h - coin.low24h || 1)) * 100))}%`,
              }}
            />
          </div>
          <div className="record-price">
            <span>
              All-time high
              <small>
                {coin.id === 1 ? "Oct 06, 2025" : "Historical snapshot"}
              </small>
            </span>
            <span>
              <strong>{formatPrice(coin.ath)}</strong>
              <Change value={(coin.price / coin.ath - 1) * 100} />
            </span>
          </div>
          <div className="record-price">
            <span>
              All-time low
              <small>
                {coin.id === 1 ? "Jul 14, 2010" : "Historical snapshot"}
              </small>
            </span>
            <span>
              <strong>{formatPrice(coin.atl)}</strong>
              <Change value={(coin.price / coin.atl - 1) * 100} />
            </span>
          </div>
          <a
            href="#historical-data"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("historical-data")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            See historical data
            <ChevronRight size={13} />
          </a>
        </section>
        <section className="tags">
          <h3>Tags</h3>
          <div>
            {(coin.id === 1
              ? [
                  "Mineable",
                  "PoW",
                  "SHA-256",
                  "Store Of Value",
                  "Bitcoin Ecosystem",
                  "Layer 1",
                ]
              : ["Cryptocurrency", `${coin.name} Ecosystem`, "Digital Assets"]
            )
              .slice(0, moreTags ? 6 : 3)
              .map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
          </div>
          <button
            onClick={() => setMoreTags(!moreTags)}
            className="text-button"
          >
            {moreTags ? "Show less" : "Show all"}
          </button>
        </section>
      </div>
    </aside>
  );
}

function Markets({ coin }) {
  const [type, setType] = useState("All");
  const [market, setMarket] = useState("Spot");
  const [page, setPage] = useState(1);
  const [pair, setPair] = useState("All pairs");
  const filtered = exchanges.filter(
    (e) =>
      (type === "All" || e.type === type) &&
      (pair === "All pairs" || e.pair === pair),
  );
  const rows = filtered.slice((page - 1) * 5, page * 5);
  useEffect(() => setPage(1), [type, pair]);
  return (
    <section className="detail-section markets-section" id="markets">
      <div className="section-heading">
        <h2>{coin.name} Markets</h2>
        <span className="sample-label">Sample markets</span>
      </div>
      <div className="market-controls">
        <div className="segmented-control">
          {["All", "CEX", "DEX"].map((t) => (
            <button
              key={t}
              className={type === t ? "active" : ""}
              onClick={() => setType(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="market-type-tabs">
          {["Spot", "Perpetual", "Futures"].map((m) => (
            <button
              key={m}
              className={market === m ? "active" : ""}
              onClick={() => setMarket(m)}
            >
              {m}
            </button>
          ))}
        </div>
        <select
          aria-label="Filter trading pair"
          value={pair}
          onChange={(e) => setPair(e.target.value)}
        >
          <option>All pairs</option>
          <option>USDT</option>
          <option>USD</option>
          <option>USDC</option>
        </select>
      </div>
      <div className="table-scroll">
        <table className="markets-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Exchange</th>
              <th>Pair</th>
              <th>Price</th>
              <th>+2% Depth</th>
              <th>Volume (24h)</th>
              <th>Volume %</th>
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((exchange, index) => (
              <tr key={exchange.id}>
                <td className="muted">{(page - 1) * 5 + index + 1}</td>
                <td>
                  <a
                    href={`https://coinmarketcap.com/exchanges/${exchange.name.toLowerCase().replaceAll(" ", "-")}/`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className={`exchange-icon exchange-${exchange.id}`}>
                      {exchange.name[0]}
                    </span>
                    <strong>{exchange.name}</strong>
                    <ExternalLink size={11} className="muted" />
                  </a>
                </td>
                <td>
                  <span className="blue">
                    {coin.symbol}/{exchange.pair}
                    {market !== "Spot" && <small> {market}</small>}
                  </span>
                </td>
                <td>{formatPrice(coin.price * (1 + index * 0.00007))}</td>
                <td>${compact((coin.volume * exchange.share) / 2e4)}</td>
                <td>
                  $
                  {compact(
                    ((coin.volume * exchange.share) / 100) *
                      (market === "Spot" ? 1 : 1.8),
                  )}
                </td>
                <td>{exchange.share.toFixed(2)}%</td>
                <td>
                  <span
                    className={`confidence ${exchange.score === "High" ? "high" : "moderate"}`}
                  >
                    {exchange.score}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p className="empty-state">No sample markets match these filters.</p>
      )}
      <div className="market-table-footer">
        <span className="muted">
          Showing {filtered.length ? (page - 1) * 5 + 1 : 0} –{" "}
          {Math.min(page * 5, filtered.length)} of {filtered.length}
        </span>
        <div className="pagination">
          <IconButton
            icon={ChevronLeft}
            label="Previous markets page"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          />
          <button className="active">{page}</button>
          <IconButton
            icon={ChevronRight}
            label="Next markets page"
            disabled={page * 5 >= filtered.length}
            onClick={() => setPage(page + 1)}
          />
        </div>
      </div>
    </section>
  );
}

function Community({ coin, compactView = false }) {
  const { notify } = useApp();
  const [vote, setVote] = useStored(`cmc-sentiment-${coin.id}`, null);
  const [feed, setFeed] = useState("Top");
  const [draft, setDraft] = useState("");
  const [posts, setPosts] = useStored(`cmc-posts-${coin.id}`, []);
  const [liked, setLiked] = useStored(`cmc-likes-${coin.id}`, []);
  const examples = [
    {
      id: "a",
      author: "Crypto Rover",
      handle: "@rovercrc",
      avatar: "CR",
      color: "#f7931a",
      text: `$${coin.symbol} is holding a key support zone. Watching volume closely as the market finds its next direction.`,
      likes: 124,
      time: "2h",
      bullish: true,
    },
    {
      id: "b",
      author: "CoinMarketCap",
      handle: "@CoinMarketCap",
      avatar: "C",
      color: "#3861fb",
      text: `What is your outlook for ${coin.name}? Share your perspective with the community.`,
      likes: 86,
      time: "4h",
      bullish: null,
    },
    {
      id: "c",
      author: "The ₿itcoin Archive",
      handle: "@BTC_Archive",
      avatar: "₿",
      color: "#202535",
      text: "Zoom out. The bigger picture is what matters. Keep learning, keep building.",
      likes: 218,
      time: "6h",
      bullish: true,
    },
  ];
  const list = [
    ...posts,
    ...(feed === "Top" ? examples : [...examples].reverse()),
  ];
  function publish(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setPosts([
      {
        id: Date.now().toString(),
        author: "You",
        handle: "@local",
        avatar: "Y",
        color: "#3861fb",
        text: draft.trim(),
        likes: 0,
        time: "now",
        bullish: vote === "bullish",
      },
      ...posts,
    ]);
    setDraft("");
    notify("Post saved in this browser only");
  }
  return (
    <aside
      className={`community-panel ${compactView ? "community-compact" : ""}`}
    >
      <div className="community-heading">
        <h2>{coin.name} community</h2>
        <MoreHorizontal size={18} />
      </div>
      <div className="community-sentiment">
        <div>
          <span className="muted">Community sentiment</span>
          <span className="muted tiny">
            {compact(coin.marketCap / 1e7)} votes <Info size={11} />
          </span>
        </div>
        <div className="sentiment-numbers">
          <strong className="positive">
            {vote === "bullish" ? 86 : 85}% <span>Bullish</span>
          </strong>
          <strong className="negative">
            <span>Bearish</span> {vote === "bullish" ? 14 : 15}%
          </strong>
        </div>
        <div className="community-sentiment-bar">
          <i style={{ width: `${vote === "bullish" ? 86 : 85}%` }} />
          <i />
        </div>
        <div className="sentiment-votes">
          <button
            className={`bullish ${vote === "bullish" ? "voted" : ""}`}
            onClick={() => setVote(vote === "bullish" ? null : "bullish")}
            aria-pressed={vote === "bullish"}
          >
            <ThumbsUp size={15} />
            Bullish
          </button>
          <button
            className={`bearish ${vote === "bearish" ? "voted" : ""}`}
            onClick={() => setVote(vote === "bearish" ? null : "bearish")}
            aria-pressed={vote === "bearish"}
          >
            <ThumbsDown size={15} />
            Bearish
          </button>
        </div>
      </div>
      <form className="community-compose" onSubmit={publish}>
        <div>
          <span className="avatar you">Y</span>
          <textarea
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`How do you feel about $${coin.symbol} today?`}
            aria-label="Write a local community post"
            rows={2}
          />
        </div>
        <div className="compose-footer">
          <span className="tiny muted">Local demo feed</span>
          <button className="primary-button" disabled={!draft.trim()}>
            <Send size={13} />
            Post
          </button>
        </div>
      </form>
      <div className="community-feed-tabs">
        {["Top", "Latest"].map((t) => (
          <button
            className={feed === t ? "active" : ""}
            onClick={() => setFeed(t)}
            key={t}
          >
            {t}
          </button>
        ))}
        <button
          className="feed-refresh"
          onClick={() => notify("Showing the saved community demo")}
          aria-label="Refresh feed"
        >
          <RefreshCw size={14} />
        </button>
      </div>
      <div className="community-feed">
        {list.map((post) => (
          <article className="community-post" key={post.id}>
            <div className="post-heading">
              <span className="avatar" style={{ background: post.color }}>
                {post.avatar}
              </span>
              <div>
                <strong>
                  {post.author}
                  <CheckCircle2 size={12} className="blue" />
                </strong>
                <span>
                  {post.handle} · {post.time}
                </span>
              </div>
              <MoreHorizontal size={16} className="muted" />
            </div>
            {post.bullish && (
              <span className="post-bullish">
                <TrendingUp size={11} />
                Bullish
              </span>
            )}
            <p>{post.text}</p>
            {post.id === "c" && (
              <div className="bitcoin-post-art">
                <Bitcoin size={55} />
                <strong>Think long term.</strong>
                <span>Bitcoin · {formatPrice(coin.price)}</span>
              </div>
            )}
            <div className="post-actions">
              <button
                className={liked.includes(post.id) ? "blue" : ""}
                aria-label={`Like post by ${post.author}`}
                aria-pressed={liked.includes(post.id)}
                onClick={() =>
                  setLiked(
                    liked.includes(post.id)
                      ? liked.filter((id) => id !== post.id)
                      : [...liked, post.id],
                  )
                }
              >
                <ThumbsUp size={14} />
                {post.likes + (liked.includes(post.id) ? 1 : 0)}
              </button>
              <button
                onClick={() => {
                  setDraft(`@${post.author.replaceAll(" ", "")} `);
                  document
                    .querySelector(".community-compose textarea")
                    ?.focus();
                }}
                aria-label={`Reply to ${post.author}`}
              >
                <MessageCircle size={14} />
                {post.id === "a" ? 18 : 7}
              </button>
              <button
                aria-label="Copy post text"
                onClick={() =>
                  navigator.clipboard
                    ?.writeText(post.text)
                    .then(() => notify("Post text copied"))
                    .catch(() => notify("Clipboard unavailable"))
                }
              >
                <Share2 size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </aside>
  );
}

function CoinNews({ coin }) {
  const [tab, setTab] = useState("Top");
  const articles = [
    {
      tag: "Market Update",
      title: `${coin.name} market overview: price, volume and key levels`,
      color: "news-blue",
    },
    {
      tag: "Research",
      title: "The crypto market at a glance: the numbers to watch",
      color: "news-purple",
    },
    {
      tag: "Learn",
      title: `Understanding ${coin.name}: a guide to the fundamentals`,
      color: "news-orange",
    },
  ];
  return (
    <section className="detail-section" id="news">
      <div className="section-heading">
        <h2>{coin.name} News</h2>
        <div className="segmented-control">
          {["Top", "Latest"].map((t) => (
            <button
              key={t}
              className={t === tab ? "active" : ""}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="news-grid">
        {(tab === "Top" ? articles : [...articles].reverse()).map(
          (article, i) => (
            <a
              className="news-card"
              key={article.tag}
              href={`https://coinmarketcap.com/headlines/news/`}
              target="_blank"
              rel="noreferrer"
            >
              <div className={`news-art ${article.color}`}>
                <CoinIcon coin={coin} size={46} />
                <span>{article.tag}</span>
                <BarChart3 size={40} />
              </div>
              <span className="tiny muted">CoinMarketCap · Sample preview</span>
              <h3>{article.title}</h3>
              <span className="tiny muted">
                Explore latest coverage <ExternalLink size={11} />
              </span>
            </a>
          ),
        )}
      </div>
    </section>
  );
}

function AboutCoin({ coin }) {
  const btc = coin.id === 1;
  const questions = btc
    ? [
        [
          "What Is Bitcoin (BTC)?",
          "Bitcoin is a decentralized digital currency introduced in a 2008 whitepaper under the name Satoshi Nakamoto. Its network launched in January 2009. Users can transfer value directly using a public, distributed ledger, without a central payment processor.",
        ],
        [
          "Who Created Bitcoin?",
          "The creator of Bitcoin used the pseudonym Satoshi Nakamoto. Its open-source software is maintained and reviewed by contributors around the world.",
        ],
        [
          "What Makes Bitcoin Unique?",
          "Bitcoin combines a publicly verifiable ledger, proof-of-work security and a supply limit of 21 million coins. Transactions are grouped into blocks and independently verified by network participants.",
        ],
        [
          "How Much Bitcoin Is in Circulation?",
          `The saved market snapshot records ${compact(coin.supply)} BTC in circulation, out of a maximum supply of 21 million. New bitcoin is introduced through mining, with the block subsidy reducing through scheduled halvings.`,
        ],
        [
          "Where Can You Buy Bitcoin?",
          "Bitcoin is listed on many cryptocurrency exchanges. The markets section above demonstrates how trading pairs, prices, volume and confidence can be compared. Market rows in this local application are sample data.",
        ],
      ]
    : [
        [
          `What Is ${coin.name} (${coin.symbol})?`,
          `${coin.name} is a digital asset tracked by CoinMarketCap. This local detail page displays a saved public snapshot of its price, market capitalization, trading volume and circulating supply. Visit the original project sources for full technical information.`,
        ],
        [
          `What is the market cap of ${coin.name}?`,
          `At the time of the saved snapshot, ${coin.name} had a market capitalization of $${compact(coin.marketCap)} and a circulating supply of ${compact(coin.supply)} ${coin.symbol}.`,
        ],
        [
          `Where can you find ${coin.name} markets?`,
          "Use the markets table above to explore the interface and filters. Its exchange-specific figures are illustrative sample values.",
        ],
      ];
  return (
    <section className="detail-section about-section" id="about">
      <h2>About {coin.name}</h2>
      {questions.map(([question, answer], index) => (
        <details key={question} open={index === 0}>
          <summary>
            {question}
            <ChevronDown size={16} />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
      <div className="about-source">
        <BookOpen size={15} />
        Learn more{" "}
        <a
          href={`https://coinmarketcap.com/currencies/${coin.slug}/`}
          target="_blank"
          rel="noreferrer"
        >
          on CoinMarketCap
          <ExternalLink size={12} />
        </a>
      </div>
    </section>
  );
}

function HistoricalData({ coin }) {
  const { notify } = useApp();
  const points = chartSeries(coin, "1M")
    .filter((_, i) => i % 24 === 0)
    .slice(-7)
    .reverse();
  return (
    <section className="detail-section" id="historical-data">
      <div className="section-heading">
        <h2>{coin.name} Historical Data</h2>
        <span className="sample-label">
          {coin.id === 1 ? "Historical snapshot" : "Simulated sample"}
        </span>
      </div>
      <div className="table-scroll">
        <table className="markets-table">
          <thead>
            <tr>
              <th>Date (UTC)</th>
              <th>Price</th>
              <th>Volume</th>
              <th>Market Cap</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.time}>
                <td>
                  {new Date(p.time).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </td>
                <td>{formatPrice(p.price)}</td>
                <td>${compact(p.volume)}</td>
                <td>${compact(p.marketCap || p.price * coin.supply)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Detail({ coin }) {
  const [active, setActive] = useState("chart");
  const sections = [
    ["chart", "Chart"],
    ["markets", "Markets"],
    ["news", "News"],
    ["about", "About"],
    ["historical-data", "Historical Data"],
  ];
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      setTimeout(() => document.getElementById(id)?.scrollIntoView(), 50);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-10% 0px -65% 0px" },
    );
    for (const [id] of sections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [coin.id]);
  return (
    <>
      <main className="detail-layout" key={coin.id}>
        <CoinStats coin={coin} />
        <div className="detail-main">
          <nav className="coin-tabs" aria-label={`${coin.name} sections`}>
            {sections.map(([id, label]) => (
              <a
                key={id}
                className={active === id ? "active" : ""}
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  setActive(id);
                  history.replaceState({}, "", `#${id}`);
                  document
                    .getElementById(id)
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {label}
              </a>
            ))}
          </nav>
          <section id="chart" className="coin-chart-section">
            <h2 className="visually-hidden">{coin.name} to USD Chart</h2>
            <PriceChart coin={coin} />
            <div className="chart-analysis">
              <Sparkles size={17} className="blue" />
              <span>What is driving {coin.symbol}'s price today?</span>
              <a
                href={`https://coinmarketcap.com/currencies/${coin.slug}/`}
                target="_blank"
                rel="noreferrer"
              >
                CMC AI
                <ChevronRight size={14} />
              </a>
            </div>
          </section>
          <Markets coin={coin} />
          <CoinNews coin={coin} />
          <AboutCoin coin={coin} />
          <HistoricalData coin={coin} />
          <section className="detail-section similar-coins">
            <h2>Similar Coins to {coin.name}</h2>
            <div>
              {coins
                .filter((c) => c.id !== coin.id)
                .slice(0, 4)
                .map((c) => (
                  <Link to={`/currencies/${c.slug}/`} key={c.id}>
                    <CoinIcon coin={c} size={28} />
                    <strong>{c.name}</strong>
                    <span>{formatPrice(c.price)}</span>
                    <Change value={c.change24h} />
                  </Link>
                ))}
            </div>
          </section>
          <section className="detail-section api-section">
            <h2>CoinMarketCap API</h2>
            <div>
              <div>
                <span className="blue tiny">BUILD WITH CRYPTO DATA</span>
                <h3>Get {coin.name} data into your app</h3>
                <p className="muted">
                  Explore market data, historical prices, and asset information.
                </p>
                <a
                  className="primary-button"
                  href="https://coinmarketcap.com/api/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Explore API
                  <ExternalLink size={14} />
                </a>
              </div>
              <div className="api-endpoints">
                <code>/v1/cryptocurrency/quotes/latest</code>
                <code>/v1/cryptocurrency/info</code>
                <code>/v1/cryptocurrency/listings/latest</code>
              </div>
            </div>
          </section>
        </div>
        <div className="detail-community">
          <Community coin={coin} />
        </div>
      </main>
      <Footer />
    </>
  );
}

function Portfolio() {
  const { currency, notify, setModal } = useApp();
  const [holdings, setHoldings] = useStored("cmc-holdings", []);
  const [dialog, setDialog] = useState(false);
  const [coinId, setCoinId] = useState(1);
  const [quantity, setQuantity] = useState("");
  const [purchasePrice, setPurchasePrice] = useState(String(coins[0].price));
  const total = holdings.reduce(
    (sum, h) =>
      sum + (coins.find((c) => c.id === h.coinId)?.price || 0) * h.quantity,
    0,
  );
  const cost = holdings.reduce(
    (sum, h) => sum + h.purchasePrice * h.quantity,
    0,
  );
  const profit = total - cost;
  function addHolding(e) {
    e.preventDefault();
    if (Number(quantity) <= 0 || Number(purchasePrice) < 0) return;
    setHoldings([
      ...holdings,
      {
        id: Date.now(),
        coinId,
        quantity: Number(quantity),
        purchasePrice: Number(purchasePrice),
      },
    ]);
    setDialog(false);
    setQuantity("");
    notify("Transaction saved in this browser");
  }
  return (
    <>
      <main className="utility-page">
        <div className="page-intro">
          <div>
            <h1>Portfolio Tracker</h1>
            <p>Track your crypto holdings in one place.</p>
          </div>
          <button className="primary-button" onClick={() => setDialog(true)}>
            <Plus size={16} />
            Add transaction
          </button>
        </div>
        <div className="portfolio-summary">
          <div>
            <span className="muted">Current balance</span>
            <h2>{formatPrice(total, currency)}</h2>
            <span className={profit < 0 ? "negative" : "positive"}>
              {profit >= 0 ? "+" : ""}
              {formatPrice(profit, currency)}{" "}
              <span className="muted">All-time profit</span>
            </span>
          </div>
          <div>
            <span className="muted">Total invested</span>
            <h3>{formatPrice(cost, currency)}</h3>
          </div>
          <div>
            <span className="muted">Assets</span>
            <h3>{new Set(holdings.map((h) => h.coinId)).size}</h3>
          </div>
        </div>
        {holdings.length ? (
          <section className="detail-section">
            <h2>Your assets</h2>
            <div className="table-scroll">
              <table className="markets-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Holdings</th>
                    <th>Value</th>
                    <th>Profit / Loss</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {holdings.map((h) => {
                    const coin = coins.find((c) => c.id === h.coinId);
                    return (
                      <tr key={h.id}>
                        <td>
                          <Link
                            to={`/currencies/${coin.slug}/`}
                            className="coin-name"
                          >
                            <CoinIcon coin={coin} />
                            <strong>{coin.name}</strong>
                            <span className="muted">{coin.symbol}</span>
                          </Link>
                        </td>
                        <td>{formatPrice(coin.price, currency)}</td>
                        <td>
                          {h.quantity} {coin.symbol}
                        </td>
                        <td>
                          {formatPrice(coin.price * h.quantity, currency)}
                        </td>
                        <td
                          className={
                            coin.price >= h.purchasePrice
                              ? "positive"
                              : "negative"
                          }
                        >
                          {formatPrice(
                            (coin.price - h.purchasePrice) * h.quantity,
                            currency,
                          )}
                        </td>
                        <td>
                          <IconButton
                            icon={X}
                            label={`Remove ${coin.name} transaction`}
                            onClick={() =>
                              setHoldings(
                                holdings.filter((row) => row.id !== h.id),
                              )
                            }
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <div className="empty-state">
            <PieChart size={58} className="blue" />
            <h2>Let's get started with your portfolio</h2>
            <p>Add your first transaction to track holdings and performance.</p>
            <button className="primary-button" onClick={() => setDialog(true)}>
              <Plus size={16} />
              Add transaction
            </button>
          </div>
        )}
        <p className="local-note">
          Transactions are saved locally. Prices use the saved market snapshot.
        </p>
      </main>
      <Footer />
      {dialog && (
        <Modal title="Add transaction" onClose={() => setDialog(false)}>
          <form className="stack-form" onSubmit={addHolding}>
            <label>
              Coin
              <select
                value={coinId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setCoinId(id);
                  setPurchasePrice(
                    String(coins.find((c) => c.id === id).price),
                  );
                }}
              >
                {coins.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.symbol})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input
                required
                type="number"
                min="0.00000001"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0.00"
              />
            </label>
            <label>
              Price per coin (USD)
              <input
                required
                type="number"
                min="0"
                step="any"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
              />
            </label>
            <p className="muted">
              Total spent:{" "}
              {formatPrice(Number(quantity) * Number(purchasePrice))}
            </p>
            <button className="primary-button">Add transaction</button>
          </form>
        </Modal>
      )}
    </>
  );
}

function Dashboard() {
  return (
    <>
      <main className="utility-page dashboard-page">
        <div className="page-intro">
          <div>
            <h1>Crypto Market Overview</h1>
            <p>A snapshot of the cryptocurrency market.</p>
          </div>
          <span className="sample-label">Saved market data</span>
        </div>
        <MarketHighlights />
        <section className="detail-section" id="dominance">
          <h2>Bitcoin Dominance</h2>
          <div className="dominance-bar">
            <i style={{ width: `${metrics.btcDominance}%` }} />
            <i style={{ width: `${metrics.ethDominance}%` }} />
            <i style={{ flex: 1 }} />
          </div>
          <div className="dominance-legend">
            <span>
              <i className="legend-dot" style={{ background: "#f7931a" }} />
              Bitcoin {metrics.btcDominance.toFixed(2)}%
            </span>
            <span>
              <i className="legend-dot" style={{ background: "#627eea" }} />
              Ethereum {metrics.ethDominance.toFixed(2)}%
            </span>
            <span>
              <i className="legend-dot" style={{ background: "#3861fb" }} />
              Others{" "}
              {(100 - metrics.btcDominance - metrics.ethDominance).toFixed(2)}%
            </span>
          </div>
        </section>
        <section className="detail-section" id="fear-greed">
          <h2>Crypto Fear and Greed Index</h2>
          <Gauge />
          <p className="muted">
            The reference snapshot shows 11 out of 100: extreme fear.
          </p>
        </section>
        <section className="detail-section" id="cmc20">
          <h2>Bitcoin Market Chart</h2>
          <PriceChart coin={coins[0]} />
        </section>
        <CryptoTable standalone />
      </main>
      <Footer />
    </>
  );
}

function ExchangesPage({ dex = false }) {
  return (
    <>
      <main className="utility-page">
        <div className="page-intro">
          <div>
            <h1>Top Cryptocurrency {dex ? "Decentralized " : ""}Exchanges</h1>
            <p>Explore exchange rankings and market information.</p>
          </div>
          <span className="sample-label">Illustrative ranking</span>
        </div>
        <div className="exchange-tabs">
          <Link to="/rankings/exchanges/" className={!dex ? "active" : ""}>
            Spot
          </Link>
          <Link to="/rankings/exchanges/dex/" className={dex ? "active" : ""}>
            DEX
          </Link>
        </div>
        <div className="table-scroll">
          <table className="markets-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Exchange</th>
                <th>Score</th>
                <th>Trading volume (24h)</th>
                <th>Markets</th>
                <th>Coins</th>
              </tr>
            </thead>
            <tbody>
              {exchanges
                .filter((e) => (e.type === "DEX") === dex)
                .map((e, i) => (
                  <tr key={e.id}>
                    <td>{i + 1}</td>
                    <td>
                      <a
                        href={`https://coinmarketcap.com/exchanges/${e.name.toLowerCase().replaceAll(" ", "-")}/`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span className={`exchange-icon exchange-${e.id}`}>
                          {e.name[0]}
                        </span>
                        <strong>{e.name}</strong>
                        <ExternalLink size={12} />
                      </a>
                    </td>
                    <td>
                      <span className="confidence high">
                        {(9.9 - i * 0.3).toFixed(1)}
                      </span>
                    </td>
                    <td>${compact((metrics.totalVol * e.share) / 100)}</td>
                    <td>{1250 - i * 83}</td>
                    <td>{420 - i * 17}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </>
  );
}

function CategoriesPage() {
  const categories = [
    ["Stablecoins", "Stablecoins"],
    ["Decentralized Finance (DeFi)", "DeFi"],
    ["Memes", "Memes"],
    ["Real World Assets", "RWA"],
    ["Top Gainers", "Gainers"],
    ["Top Losers", "Losers"],
  ];
  return (
    <>
      <main className="utility-page">
        <div className="page-intro">
          <div>
            <h1>Cryptocurrency Sectors</h1>
            <p>Explore cryptocurrencies by category.</p>
          </div>
        </div>
        <div className="category-grid">
          {categories.map(([label, category]) => {
            const selected = filterAndSort(coins, { category });
            return (
              <Link
                to={`/?category=${category}`}
                className="category-card"
                key={label}
              >
                <div>
                  <h2>{label}</h2>
                  <ChevronRight size={18} />
                </div>
                <span className="muted">Market cap</span>
                <strong>
                  ${compact(selected.reduce((sum, c) => sum + c.marketCap, 0))}
                </strong>
                <div className="category-coin-icons">
                  {selected.slice(0, 6).map((c) => (
                    <CoinIcon coin={c} key={c.id} />
                  ))}
                </div>
                <span className="tiny muted">
                  {selected.length} assets in the local snapshot
                </span>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}

function Newsletter() {
  const { notify } = useApp();
  const [email, setEmail] = useState("");
  return (
    <section className="newsletter">
      <div>
        <span className="blue tiny">STAY ON TOP OF CRYPTO. ALL THE TIME.</span>
        <h2>
          Be the first to know about
          <br />
          <strong>crypto news, every day.</strong>
        </h2>
        <p className="muted">
          Get crypto analysis, news and updates right to your inbox.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (email) {
            notify("Demo only. No email was sent or subscription created.");
            setEmail("");
          }
        }}
      >
        <label className="visually-hidden" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          id="newsletter-email"
          required
          type="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="primary-button">Subscribe</button>
        <span className="tiny muted">
          Local preview · no email is submitted
        </span>
      </form>
    </section>
  );
}

function Footer() {
  const { theme, setTheme, currency, setModal } = useApp();
  const groups = [
    [
      "Products",
      [
        ["CMC AI", "https://coinmarketcap.com/ai/"],
        ["CMC API", "https://coinmarketcap.com/api/"],
        ["DexScan", "https://dex.coinmarketcap.com/"],
        ["Portfolio", "/portfolio-tracker/"],
        ["Watchlist", "/watchlist/"],
        ["Global Charts", "/charts/"],
      ],
    ],
    [
      "Company",
      [
        ["About us", "https://coinmarketcap.com/about/"],
        ["Terms of use", "https://coinmarketcap.com/terms/"],
        ["Privacy Policy", "https://coinmarketcap.com/privacy/"],
        ["Disclaimer", "https://coinmarketcap.com/disclaimer/"],
        ["Careers", "https://coinmarketcap.com/jobs/"],
      ],
    ],
    [
      "Support",
      [
        ["Request Form", "https://coinmarketcap.com/request/"],
        ["Contact Support", "https://support.coinmarketcap.com/"],
        ["FAQ", "https://support.coinmarketcap.com/hc/en-us"],
        ["Glossary", "https://coinmarketcap.com/academy/glossary"],
      ],
    ],
    [
      "Socials",
      [
        ["X (Twitter)", "https://twitter.com/CoinMarketCap"],
        ["Community", "/community/"],
        ["Telegram", "https://t.me/CoinMarketCap"],
        ["Instagram", "https://www.instagram.com/coinmarketcap/"],
        ["Reddit", "https://www.reddit.com/r/CoinMarketCap/"],
      ],
    ],
  ];
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/">
            <img src="/assets/cmc-logo.svg" width="190" alt="CoinMarketCap" />
          </Link>
          <div className="footer-preferences">
            <button onClick={() => setModal("settings")}>
              <Globe size={15} />
              English
              <ChevronDown size={12} />
            </button>
            <button onClick={() => setModal("settings")}>
              {currency}
              <ChevronDown size={12} />
            </button>
            <IconButton
              icon={theme === "dark" ? Sun : Moon}
              label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            />
          </div>
        </div>
        {groups.map(([title, links]) => (
          <div className="footer-group" key={title}>
            <h3>{title}</h3>
            {links.map(([label, href]) =>
              href.startsWith("/") ? (
                <Link to={href} key={label}>
                  {label}
                </Link>
              ) : (
                <a key={label} href={href} target="_blank" rel="noreferrer">
                  {label}
                </a>
              ),
            )}
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        <span>
          © 2026 CoinMarketCap. Local React recreation for interface
          development.
        </span>
        <span>
          Sample data ·{" "}
          <time dateTime={snapshotAt}>
            {new Date(snapshotAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
              timeZone: "UTC",
            })}
          </time>
        </span>
      </div>
    </footer>
  );
}

function SearchDialog({ close }) {
  const [query, setQuery] = useState("");
  const results = filterAndSort(
    [
      ...coins,
      ...trending
        .filter((t) => !coins.some((c) => c.id === t.id))
        .map((t) => ({ ...t, rank: 999, change24h: t.change })),
    ],
    { query },
  ).slice(0, 8);
  return (
    <Modal title="Search" onClose={close} className="search-dialog">
      <div className="search-input">
        <Search size={19} />
        <input
          autoFocus
          placeholder="Search coins, tokens..."
          aria-label="Search coins"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <kbd>ESC</kbd>
      </div>
      <h4 className="muted">
        {query ? "Cryptocurrencies" : "Popular cryptocurrencies"}
      </h4>
      <div className="search-results">
        {results.map((c) => (
          <Link to={`/currencies/${c.slug}/`} key={c.id} onClick={close}>
            <CoinIcon coin={c} size={30} />
            <div>
              <strong>{c.name}</strong>
              <span className="muted">
                {c.symbol} <span className="rank-badge">#{c.rank}</span>
              </span>
            </div>
            <span>
              {formatPrice(c.price)}
              <Change value={c.change24h ?? c.change} />
            </span>
            <ChevronRight size={15} className="muted" />
          </Link>
        ))}
      </div>
      {!results.length && (
        <p className="empty-state">No coins match “{query}”.</p>
      )}
    </Modal>
  );
}

export function App() {
  const [path, setPath] = useState(location.pathname + location.search);
  const [watchlist, setWatchlist] = useStored("cmc-watchlist", []);
  const [theme, setTheme] = useStored("cmc-theme", "light");
  const [currency, setCurrency] = useStored("cmc-currency", "USD");
  const [modalState, setModalState] = useState(null);
  const [toast, setToast] = useState("");
  const [alertPrice, setAlertPrice] = useState("");
  const [alerts, setAlerts] = useStored("cmc-alerts", []);
  const toastTimer = useRef(null);
  const setModal = (name, coinId = null) =>
    setModalState(name ? { name, coinId } : null);
  function notify(message) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4000);
  }
  const close = React.useCallback(() => setModalState(null), []);
  useEffect(() => {
    const handler = () => setPath(location.pathname + location.search);
    addEventListener("popstate", handler);
    return () => removeEventListener("popstate", handler);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      theme === "dark" ? "#0d1421" : "#ffffff";
  }, [theme]);
  useEffect(() => {
    const handler = (e) => {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          document.activeElement?.tagName,
        )
      ) {
        e.preventDefault();
        setModal("search");
      }
    };
    addEventListener("keydown", handler);
    return () => removeEventListener("keydown", handler);
  }, []);
  const slug = path.match(/^\/currencies\/([^/?]+)/)?.[1];
  const selectedCoin =
    coins.find((c) => c.slug === slug) || trending.find((c) => c.slug === slug);
  const coin =
    selectedCoin &&
    (selectedCoin.marketCap
      ? selectedCoin
      : {
          ...selectedCoin,
          rank: 738,
          marketCap: selectedCoin.price * 558e6,
          volume: 132e6,
          supply: 558e6,
          totalSupply: 1e9,
          maxSupply: 1e9,
          ath: selectedCoin.price * 5,
          atl: selectedCoin.price / 5,
          high24h: selectedCoin.price * 1.1,
          low24h: selectedCoin.price * 0.8,
          change24h: selectedCoin.change,
          change7d: selectedCoin.change,
          change1h: 0,
        });
  const category = path.startsWith("/watchlist")
    ? "Watchlist"
    : path.startsWith("/trending")
      ? "Trending"
      : path.startsWith("/gainers")
        ? "Gainers"
        : path.startsWith("/most-viewed")
          ? "Most Visited"
          : path.startsWith("/new")
            ? "New"
            : new URLSearchParams(path.split("?")[1]).get("category") || "Top";
  useEffect(() => {
    document.title = coin
      ? `${coin.name} price today, ${coin.symbol} to USD live price, marketcap and chart | CoinMarketCap`
      : path.includes("portfolio")
        ? "Crypto Portfolio Tracker | CoinMarketCap"
        : "Cryptocurrency Prices, Charts And Market Capitalizations | CoinMarketCap";
  }, [coin?.id, path]);
  const value = {
    watchlist,
    toggleWatch: (id) =>
      setWatchlist(
        watchlist.includes(id)
          ? watchlist.filter((x) => x !== id)
          : [...watchlist, id],
      ),
    currency,
    setCurrency,
    theme,
    setTheme,
    setModal,
    notify,
  };
  let page;
  if (slug)
    page = coin ? (
      <Detail coin={coin} key={coin.id} />
    ) : (
      <>
        <main className="empty-state">
          <Search size={44} />
          <h1>Cryptocurrency not found</h1>
          <p>This coin is not included in the local dataset.</p>
          <Link to="/" className="primary-button">
            Back to market
          </Link>
        </main>
        <Footer />
      </>
    );
  else if (path.startsWith("/portfolio")) page = <Portfolio />;
  else if (path.startsWith("/charts")) page = <Dashboard />;
  else if (path.startsWith("/rankings/exchanges"))
    page = <ExchangesPage dex={path.includes("/dex")} />;
  else if (path.startsWith("/cryptocurrency-category"))
    page = <CategoriesPage />;
  else if (path.startsWith("/community"))
    page = (
      <>
        <main className="utility-page community-page">
          <Community coin={coins[0]} compactView />
        </main>
        <Footer />
      </>
    );
  else if (path.startsWith("/headlines"))
    page = (
      <>
        <main className="utility-page">
          <CoinNews coin={coins[0]} />
        </main>
        <Footer />
      </>
    );
  else page = <Home category={category} />;
  return (
    <AppContext.Provider value={value}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <div id="main-content">{page}</div>
      <StatsBar />
      {modalState?.name === "search" && <SearchDialog close={close} />}
      {modalState?.name === "settings" && (
        <Modal title="Preferences" onClose={close}>
          <div className="stack-form">
            <label>
              Display currency
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                {Object.keys(currencyRates).map((c) => (
                  <option value={c} key={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <p className="tiny muted">
              Conversion rates are fixed sample rates.
            </p>
            <label>
              Appearance
              <select value={theme} onChange={(e) => setTheme(e.target.value)}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <button className="primary-button" onClick={close}>
              Done
            </button>
          </div>
        </Modal>
      )}
      {modalState?.name === "login" && (
        <Modal title="Welcome to CoinMarketCap" onClose={close}>
          <div className="login-demo">
            <img src="/assets/cmc-logo.svg" alt="CoinMarketCap" width="190" />
            <h3>Your crypto journey starts here</h3>
            <p className="muted">
              This is a local interface demo. Watchlists, portfolio transactions
              and preferences work in your browser without an account.
            </p>
            <button
              className="primary-button full-width"
              onClick={() => {
                close();
                navigate("/portfolio-tracker/");
              }}
            >
              Continue to local portfolio
            </button>
            <a
              href="https://coinmarketcap.com/"
              target="_blank"
              rel="noreferrer"
            >
              Visit the original site
              <ExternalLink size={13} />
            </a>
          </div>
        </Modal>
      )}
      {modalState?.name === "alert" && (
        <Modal title="Create price alert" onClose={close}>
          <form
            className="stack-form"
            onSubmit={(e) => {
              e.preventDefault();
              setAlerts([
                ...alerts,
                {
                  coinId: modalState.coinId || coin?.id || 1,
                  price: Number(alertPrice),
                  createdAt: new Date().toISOString(),
                },
              ]);
              setAlertPrice("");
              close();
              notify("Price alert saved locally");
            }}
          >
            <p className="muted">
              Save a target for{" "}
              {
                (
                  coins.find((c) => c.id === modalState.coinId) ||
                  coin ||
                  coins[0]
                ).name
              }
              . This demo does not monitor prices or send notifications.
            </p>
            <label>
              Target price (USD)
              <input
                required
                type="number"
                min="0.00000001"
                step="any"
                value={alertPrice}
                onChange={(e) => setAlertPrice(e.target.value)}
                placeholder="Enter target price"
              />
            </label>
            <button className="primary-button">
              <Bell size={15} />
              Save alert
            </button>
          </form>
          {alerts.length > 0 && (
            <div className="saved-alerts">
              <h3>Saved alerts</h3>
              {alerts.map((a, i) => (
                <div key={`${a.createdAt}-${i}`}>
                  <span>
                    {coins.find((c) => c.id === a.coinId)?.symbol || "BTC"} ·{" "}
                    {formatPrice(a.price)}
                  </span>
                  <IconButton
                    icon={X}
                    label="Remove saved alert"
                    onClick={() =>
                      setAlerts(alerts.filter((_, index) => index !== i))
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {toast}
          <IconButton
            icon={X}
            label="Dismiss notification"
            onClick={() => setToast("")}
          />
        </div>
      )}
    </AppContext.Provider>
  );
}

const rootElement = document.getElementById("root");
if (rootElement)
  createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
