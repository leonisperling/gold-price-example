"use client";

import { useEffect, useState } from "react";

interface GoldData {
  price: number;
  timestamp: number;
}

const RING_SIZES = [48, 50, 52, 54, 56, 58, 60, 62, 64, 66, 68];

const CARATS = [
  { label: "9k  — 37.5% pure",  purity: 9 / 24,  density: 11.5 },
  { label: "14k — 58.3% pure",  purity: 14 / 24, density: 13.8 },
  { label: "18k — 75.0% pure",  purity: 18 / 24, density: 15.5 },
  { label: "22k — 91.7% pure",  purity: 22 / 24, density: 17.8 },
  { label: "24k — 99.9% pure",  purity: 24 / 24, density: 19.3 },
];

const WIDTHS = [
  { label: "4 mm — Slender",   mm: 4 },
  { label: "6 mm — Classic",   mm: 6 },
  { label: "8 mm — Bold",      mm: 8 },
];

const THICKNESS_MM = 1.8;
const MARKUP = 2.5;
const TROY_OZ_TO_GRAMS = 31.1035;

function calcRingWeight(sizeMm: number, widthMm: number, densityGcm3: number): number {
  const volumeCm3 = (sizeMm * widthMm * THICKNESS_MM) / 1000;
  return volumeCm3 * densityGcm3;
}

function calcPrice(spotUsd: number, sizeMm: number, widthMm: number, carat: typeof CARATS[0]): number {
  const weight = calcRingWeight(sizeMm, widthMm, carat.density);
  const pureGold = weight * carat.purity;
  return pureGold * (spotUsd / TROY_OZ_TO_GRAMS) * MARKUP;
}

const fmt = (n: number) =>
  n.toLocaleString("en-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Home() {
  const [goldData, setGoldData] = useState<GoldData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedSize, setSelectedSize] = useState(52);
  const [selectedCarat, setSelectedCarat] = useState(CARATS[2]);
  const [selectedWidth, setSelectedWidth] = useState(WIDTHS[0]);

  const ONE_DAY_MS = 86_400_000;

  async function fetchGoldPrice() {
    const cached = localStorage.getItem("goldData");
    if (cached) {
      const { data: cachedData, fetchedAt } = JSON.parse(cached);
      if (Date.now() - fetchedAt < ONE_DAY_MS) {
        setGoldData(cachedData);
        setLoading(false);
        return;
      }
    }
    try {
      const res = await fetch("/api/gold");
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Failed to fetch");
      }
      const json = await res.json();
      localStorage.setItem("goldData", JSON.stringify({ data: json, fetchedAt: Date.now() }));
      setGoldData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchGoldPrice();
  }, []);

  const ringPrice =
    goldData && !loading
      ? calcPrice(goldData.price, selectedSize, selectedWidth.mm, selectedCarat)
      : null;

  const ringWeight = calcRingWeight(selectedSize, selectedWidth.mm, selectedCarat.density);

  return (
    <div className="min-h-screen bg-white text-stone-800 flex flex-col font-serif">

      {/* Nav */}
      <header className="px-10 py-6 flex items-center justify-between border-b border-stone-100">
        <div className="flex items-center gap-2.5">
          <span className="text-amber-500 text-lg">◈</span>
          <span className="tracking-[0.25em] text-xs uppercase text-stone-500 font-sans">
            Aurum Rings
          </span>
        </div>
        <span className="text-xs text-stone-400 font-sans tracking-wide">
          {goldData
            ? `Gold spot — EUR ${fmt(goldData.price)} / oz`
            : loading
            ? "Loading…"
            : ""}
        </span>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-16 px-10 py-20 max-w-5xl mx-auto w-full">

        {/* Left — ring visual */}
        <div className="flex flex-col items-center gap-6 flex-shrink-0">
          <div className="w-64 h-64 flex items-center justify-center">
            <div
              className="rounded-full border-amber-400 shadow-[0_4px_40px_rgba(217,119,6,0.15)] transition-all duration-500"
              style={{
                width: `${100 + (selectedSize - 48) * 2.5}px`,
                height: `${100 + (selectedSize - 48) * 2.5}px`,
                borderWidth: `${selectedWidth.mm * 4}px`,
                borderStyle: "solid",
                borderColor: selectedCarat.purity > 0.9 ? "#f59e0b" : selectedCarat.purity > 0.7 ? "#d97706" : "#b45309",
              }}
            />
          </div>
          <p className="text-xs text-stone-400 font-sans tracking-widest uppercase">
            Preview — not to scale
          </p>
        </div>

        {/* Right — configurator */}
        <div className="flex flex-col gap-8 w-full max-w-sm">
          <div>
            <h1 className="text-3xl font-semibold leading-snug text-stone-800">
              Your Wedding Ring,<br />
              <span className="text-amber-600">Crafted for You</span>
            </h1>
            <p className="text-stone-400 text-sm mt-3 font-sans leading-relaxed">
              Configure your ring below. The price reflects the live gold spot rate.
            </p>
          </div>

          <div className="flex flex-col gap-5">

            {/* Size */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase tracking-widest text-stone-400 font-sans">
                Ring Size (EU)
              </label>
              <div className="relative">
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(Number(e.target.value))}
                  className="w-full appearance-none bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 text-sm text-stone-700 font-sans focus:outline-none focus:border-amber-400 transition-colors cursor-pointer"
                >
                  {RING_SIZES.map((size) => (
                    <option key={size} value={size}>
                      Size {size}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-xs">▾</span>
              </div>
            </div>

            {/* Carat */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase tracking-widest text-stone-400 font-sans">
                Gold Carat
              </label>
              <div className="relative">
                <select
                  value={selectedCarat.label}
                  onChange={(e) => setSelectedCarat(CARATS.find((c) => c.label === e.target.value)!)}
                  className="w-full appearance-none bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 text-sm text-stone-700 font-sans focus:outline-none focus:border-amber-400 transition-colors cursor-pointer"
                >
                  {CARATS.map((c) => (
                    <option key={c.label} value={c.label}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-xs">▾</span>
              </div>
            </div>

            {/* Width */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase tracking-widest text-stone-400 font-sans">
                Band Width
              </label>
              <div className="relative">
                <select
                  value={selectedWidth.label}
                  onChange={(e) => setSelectedWidth(WIDTHS.find((w) => w.label === e.target.value)!)}
                  className="w-full appearance-none bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 text-sm text-stone-700 font-sans focus:outline-none focus:border-amber-400 transition-colors cursor-pointer"
                >
                  {WIDTHS.map((w) => (
                    <option key={w.label} value={w.label}>
                      {w.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-xs">▾</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-stone-100" />

          {/* Price */}
          <div className="flex items-end justify-between">
            <div>
              {error ? (
                <p className="text-red-400 text-sm font-sans">{error}</p>
              ) : loading ? (
                <div className="h-9 w-36 bg-stone-100 rounded-md animate-pulse" />
              ) : (
                <>
                  <p className="text-3xl font-semibold text-stone-800 tracking-tight">
                    EUR {ringPrice !== null ? fmt(ringPrice) : "—"}
                  </p>
                  <p className="text-stone-400 text-xs mt-1 font-sans">
                    {ringWeight.toFixed(2)} g · {selectedCarat.label.split("—")[0].trim()} · {selectedWidth.label.split("—")[0].trim()}
                  </p>
                </>
              )}
            </div>
            <button className="bg-stone-800 hover:bg-amber-600 text-white text-xs font-sans tracking-widest uppercase px-6 py-3 rounded-lg transition-colors duration-200">
              Enquire
            </button>
          </div>

          <p className="text-stone-300 text-xs font-sans leading-relaxed">
            Indicative price based on live gold spot rate plus craftsmanship.
            Final quote on order confirmation.
          </p>
        </div>
      </main>
    </div>
  );
}
