import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/main";
import { coins } from "../src/market";

let container, root;
const query = (selector) => container.querySelector(selector);
const all = (selector) => [...container.querySelectorAll(selector)];
const textButton = (label) =>
  all("button").find((el) => el.textContent.trim() === label);
const click = (element) =>
  act(() =>
    element.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }),
    ),
  );
function input(element, value) {
  act(() => {
    const prototype =
      element.tagName === "SELECT"
        ? HTMLSelectElement.prototype
        : element.tagName === "TEXTAREA"
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, "value").set.call(
      element,
      value,
    );
    element.dispatchEvent(
      new Event(element.tagName === "SELECT" ? "change" : "input", {
        bubbles: true,
      }),
    );
  });
}
function render(path = "/") {
  history.replaceState({}, "", path);
  act(() => root.render(<App />));
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.theme = "light";
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.clearAllMocks();
});

describe("Application workflows (DOM integration)", () => {
  it("renders home, paginates and sorts price in both directions", () => {
    render();
    expect(all(".crypto-table tbody tr")).toHaveLength(25);
    expect(query(".crypto-table tbody .coin-name").textContent).toContain(
      "Bitcoin",
    );
    click(query('[aria-label="Next page"]'));
    expect(query(".crypto-table tbody .rank-cell").textContent).toBe("26");
    click(
      all(".crypto-table th button").find((b) => b.textContent === "Price"),
    );
    click(query('[aria-label="Page 1"]'));
    const descending = all(".crypto-table tbody .price-cell").map((el) =>
      Number(el.textContent.replace(/[^\d.]/g, "")),
    );
    expect(descending[0]).toBeGreaterThanOrEqual(descending[1]);
    click(
      all(".crypto-table th button").find((b) => b.textContent === "Price"),
    );
    const ascending = all(".crypto-table tbody .price-cell").map((el) =>
      Number(el.textContent.replace(/[^\d.]/g, "")),
    );
    expect(ascending[0]).toBeLessThanOrEqual(ascending.at(-1));
  });
  it("persists stars and filters the watchlist route", () => {
    render();
    click(query('[aria-label="Add Bitcoin to watchlist"]'));
    expect(JSON.parse(localStorage.getItem("cmc-watchlist"))).toEqual([1]);
    click(query('.home-tabs a[href="/watchlist/"]'));
    expect(location.pathname).toBe("/watchlist/");
    expect(all(".crypto-table tbody tr")).toHaveLength(1);
    click(query('[aria-label="Remove Bitcoin from watchlist"]'));
    expect(container.textContent).toContain("Your watchlist starts here");
  });
  it("opens search, finds Ethereum and navigates to its detail page", () => {
    render();
    click(query('[aria-label="Search cryptocurrencies"]'));
    input(query('[aria-label="Search coins"]'), "ethereum");
    const result = query('.search-results a[href="/currencies/ethereum/"]');
    expect(result).not.toBeNull();
    click(result);
    expect(location.pathname).toBe("/currencies/ethereum/");
    expect(query(".coin-title-row h1").textContent).toContain("Ethereum");
    expect(query(".chart-source-label").textContent).toContain("Simulated");
    expect(query('[role="dialog"]')).toBeNull();
  });
  it("converts Bitcoin amounts bidirectionally and toggles its watchlist button", () => {
    render("/currencies/bitcoin/");
    input(query('[aria-label="BTC amount"]'), "2");
    expect(Number(query('[aria-label="USD amount"]').value)).toBeCloseTo(
      coins[0].price * 2,
      2,
    );
    input(query('[aria-label="USD amount"]'), String(coins[0].price * 3));
    expect(Number(query('[aria-label="BTC amount"]').value)).toBeCloseTo(3, 8);
    click(query(".watchlist-button"));
    expect(query(".watchlist-button").getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(query("button button")).toBeNull();
  });
  it("changes historical range, candle view and exchange filters", () => {
    render("/currencies/bitcoin/");
    click(all(".range-tabs button").find((b) => b.textContent === "7D"));
    expect(query(".chart-plot svg").getAttribute("aria-label")).toContain("7D");
    click(query('[aria-label="Switch to candle view"]'));
    expect(query('[aria-label="Switch to line view"]')).not.toBeNull();
    click(textButton("Compare"));
    click(
      all(".comparison-choice").find((b) => b.textContent.includes("Ethereum")),
    );
    expect(container.textContent).toContain("vs ETH");
    expect(query('[role="dialog"]')).toBeNull();
    click(
      all(".markets-section .segmented-control button").find(
        (b) => b.textContent === "DEX",
      ),
    );
    expect(all(".markets-section tbody tr")).toHaveLength(2);
    expect(query(".markets-section tbody").textContent).toContain("Uniswap");
  });
  it("saves an alert and respects Escape to close the dialog", () => {
    render("/currencies/bitcoin/");
    click(query('[aria-label="Create price alert"]'));
    input(query(".stack-form input"), "70000");
    act(() =>
      query(".stack-form").dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );
    expect(JSON.parse(localStorage.getItem("cmc-alerts"))[0]).toMatchObject({
      coinId: 1,
      price: 70000,
    });
    click(query('[aria-label="Search cryptocurrencies"]'));
    act(() =>
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      ),
    );
    expect(query('[role="dialog"]')).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });
  it("adds a portfolio transaction, calculates value and removes it", () => {
    render("/portfolio-tracker/");
    click(all("button").find((b) => b.textContent.includes("Add transaction")));
    input(query('input[type="number"]'), "2");
    input(all('input[type="number"]')[1], "50000");
    act(() =>
      query(".stack-form").dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );
    const saved = JSON.parse(localStorage.getItem("cmc-holdings"));
    expect(saved[0]).toMatchObject({
      coinId: 1,
      quantity: 2,
      purchasePrice: 50000,
    });
    expect(query(".portfolio-summary").textContent).toContain("$122,695.13");
    click(query('[aria-label="Remove Bitcoin transaction"]'));
    expect(JSON.parse(localStorage.getItem("cmc-holdings"))).toEqual([]);
  });
  it("applies columns, category filters and the saved color theme", () => {
    render();
    click(textButton("Columns"));
    const checkbox = all(".column-options label")
      .find((el) => el.textContent === "Sentiment")
      .querySelector("input");
    click(checkbox);
    click(textButton("Apply changes"));
    expect(
      all(".crypto-table th").some((th) =>
        th.textContent.includes("Sentiment"),
      ),
    ).toBe(false);
    input(
      query('[aria-label="Filter cryptocurrency category"]'),
      "Stablecoins",
    );
    expect(all(".crypto-table tbody tr").length).toBeLessThan(25);
    expect(query(".crypto-table tbody").textContent).toContain("USDT");
    click(query('[aria-label="Toggle color theme"]'));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(JSON.parse(localStorage.getItem("cmc-theme"))).toBe("dark");
  });
  it("provides an explicit unknown-coin state rather than silently showing Bitcoin", () => {
    render("/currencies/unknown-coin/");
    expect(container.textContent).toContain("Cryptocurrency not found");
    expect(query(".coin-sidebar")).toBeNull();
  });
});
