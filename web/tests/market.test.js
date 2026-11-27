import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import {
  coins,
  trending,
  filterAndSort,
  convertAmount,
  chartSeries,
  chartGeometry,
  formatPrice,
} from "../src/market";

describe("Market snapshot and calculations", () => {
  it("provides 100 distinct currency detail routes with local images", () => {
    expect(coins).toHaveLength(100);
    expect(new Set(coins.map((c) => c.slug)).size).toBe(100);
    for (const coin of [...coins, ...trending]) {
      expect(coin.price).toBeGreaterThan(0);
      expect(existsSync(`public/assets/coins/${coin.id}.png`)).toBe(true);
      expect(existsSync(`public/assets/sparklines/${coin.id}.svg`)).toBe(true);
    }
  });
  it("combines search, cap filters, ordering and a watchlist without mutating the data", () => {
    const initial = coins.map((c) => c.id);
    const result = filterAndSort(coins, {
      category: "Watchlist",
      watchlist: [1, 1027, 825],
      minCap: 1e11,
      sort: "price",
      direction: "desc",
    });
    expect(result.map((c) => c.id)).toEqual([1, 1027, 825]);
    expect(
      filterAndSort(coins, { query: "ethereum" }).map((c) => c.symbol),
    ).toContain("ETH");
    expect(filterAndSort(coins, { query: "no-such-coin-xyz" })).toEqual([]);
    expect(coins.map((c) => c.id)).toEqual(initial);
  });
  it("orders gainers by change and excludes negative changes", () => {
    const list = filterAndSort(coins, { category: "Gainers" });
    expect(list.every((c) => c.change24h > 0)).toBe(true);
    expect(list[0].change24h).toBe(Math.max(...list.map((c) => c.change24h)));
  });
  it("converts in both directions and handles invalid input", () => {
    expect(convertAmount(2, 60000)).toBe(120000);
    expect(convertAmount(120000, 60000, "usd")).toBe(2);
    expect(convertAmount(Number.NaN, 60000)).toBe(0);
    expect(convertAmount(2, 0, "usd")).toBe(0);
    expect(formatPrice(0.00000123)).toBe("$0.00000123");
  });
  it("builds finite chart geometry for all supported periods and assets", () => {
    for (const range of ["1D", "7D", "1M", "1Y", "All"]) {
      for (const coin of [coins[0], coins[1], coins[2], coins.at(-1)]) {
        const series = chartSeries(coin, range);
        expect(series.length).toBeGreaterThan(100);
        expect(
          series.every(
            (p, i) =>
              Number.isFinite(p.price) &&
              p.price > 0 &&
              (!i || p.time > series[i - 1].time),
          ),
        ).toBe(true);
        const geometry = chartGeometry(series);
        expect(geometry.path).not.toMatch(/NaN|Infinity/);
        expect(geometry.high).toBeGreaterThan(geometry.low);
      }
    }
    expect(chartGeometry([{ price: 1 }, { price: 1 }]).path).not.toMatch(
      /NaN|Infinity/,
    );
  });
});
