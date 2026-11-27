import fs from "node:fs/promises";
import { load } from "cheerio";

// Run from web/. Downloads only public display resources, never executable scripts.
const html = await fs.readFile("research/home.html", "utf8");
const $ = load(html);
const original = JSON.parse($("#__NEXT_DATA__").text());
const homepage = original.props.dehydratedState.queries.find(
  (q) => q.queryKey[0] === "homepage-data",
).state.data.data;
const market = JSON.parse(await fs.readFile("src/market-data.json", "utf8"));
market.trending = homepage.spotlight.trendingList.slice(0, 5).map((c) => ({
  id: c.id,
  name: c.name,
  symbol: c.symbol,
  slug: c.slug,
  price: c.priceChange.price,
  change: c.priceChange.priceChange24h,
}));
await fs.writeFile("src/market-data.json", JSON.stringify(market, null, 2));
await fs.mkdir("public/assets/coins", { recursive: true });
await fs.mkdir("public/assets/sparklines", { recursive: true });
await fs.mkdir("public/assets/fonts", { recursive: true });
const assets = [];
for (const weight of ["Regular", "Medium", "SemiBold", "Bold"])
  assets.push({
    url: `https://s2.coinmarketcap.com/static/cloud/fonts/inter/Inter-${weight}-new.woff2`,
    file: `fonts/Inter-${weight}.woff2`,
  });
for (const id of new Set(
  [...market.coins, ...market.trending].map((c) => c.id),
)) {
  assets.push({
    url: `https://s2.coinmarketcap.com/static/img/coins/64x64/${id}.png`,
    file: `coins/${id}.png`,
  });
  assets.push({
    url: `https://s3.coinmarketcap.com/generated/sparklines/web/7d/2781/${id}.svg`,
    file: `sparklines/${id}.svg`,
  });
}
assets.push({
  url: "https://coinmarketcap.com/apple-touch-icon.png",
  file: "cmc-favicon.png",
});
const results = [];
for (let i = 0; i < assets.length; i += 12) {
  await Promise.all(
    assets.slice(i, i + 12).map(async (asset) => {
      try {
        const response = await fetch(asset.url, {
          signal: AbortSignal.timeout(20000),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        await fs.writeFile(
          `public/assets/${asset.file}`,
          Buffer.from(await response.arrayBuffer()),
        );
        results.push({ ...asset, status: "downloaded" });
      } catch (error) {
        results.push({ ...asset, status: error.message });
      }
    }),
  );
}
for (const range of ["1D", "7D", "1M", "1Y", "ALL"]) {
  try {
    const url = `https://api.coinmarketcap.com/data-api/v3/cryptocurrency/detail/chart?id=1&range=${range}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    const chart = await response.json();
    if (chart.data?.points && Object.keys(chart.data.points).length) {
      await fs.writeFile(
        `src/chart-${range}.json`,
        JSON.stringify(chart.data.points),
      );
      console.log("Chart", range, Object.keys(chart.data.points).length);
    } else console.log("Chart unavailable", range, response.status);
  } catch (error) {
    console.log("Chart unavailable", range, error.message);
  }
}
await fs.writeFile(
  "research/assets-manifest.json",
  JSON.stringify(results, null, 2),
);
console.log(
  `Assets: ${results.filter((r) => r.status === "downloaded").length}/${results.length}`,
);
console.log(
  "Failed:",
  results.filter((r) => r.status !== "downloaded"),
);
