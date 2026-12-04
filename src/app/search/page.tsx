"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search as SearchIcon, Clock, X } from "lucide-react";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

const SUGGESTIONS = [
  "Supima T-Shirt",
  "Linen Shirt",
  "Jamdani Saree",
  "Midi Dress",
  "Trench Coat",
  "Raw Denim",
];

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const qParam = searchParams.get("q") || "";

  const [input, setInput] = useState(qParam);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    setInput(qParam);
    if (qParam) {
      try {
        const stored = JSON.parse(
          localStorage.getItem("atelier_search_history") || "[]"
        ) as string[];
        const next = [
          qParam,
          ...stored.filter((s) => s.toLowerCase() !== qParam.toLowerCase()),
        ].slice(0, 6);
        localStorage.setItem("atelier_search_history", JSON.stringify(next));
        setHistory(next);
      } catch {
        // ignore
      }
    } else {
      try {
        const stored = JSON.parse(
          localStorage.getItem("atelier_search_history") || "[]"
        ) as string[];
        setHistory(stored);
      } catch {
        // ignore
      }
    }
  }, [qParam]);

  const submitQuery = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    router.push(`/search?q=${encodeURIComponent(clean)}`);
  };

  return (
    <div>
      <div className="bg-white border-b border-stone-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuery(input);
            }}
            className="flex items-center gap-3 border-b-2 border-stone-900 pb-2"
          >
            <SearchIcon className="w-5 h-5 text-stone-400" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search by product name, fabric, brand, or category..."
              className="w-full text-base sm:text-lg bg-transparent focus:outline-none text-stone-900"
            />
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                className="p-1 text-stone-400 hover:text-stone-900"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="px-5 py-2 bg-stone-900 text-white text-xs uppercase tracking-wider font-medium cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Suggestions & History */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {history.length > 0 && (
              <>
                <span className="text-[11px] uppercase tracking-wider text-stone-400 flex items-center gap-1 mr-1">
                  <Clock className="w-3 h-3" /> Recent:
                </span>
                {history.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => submitQuery(item)}
                    className="text-xs px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                  >
                    {item}
                  </button>
                ))}
              </>
            )}
            <span className="text-[11px] uppercase tracking-wider text-stone-400 ml-2 mr-1">
              Popular:
            </span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => submitQuery(s)}
                className="text-xs px-2.5 py-1 border border-stone-200 hover:border-stone-900 text-stone-700 cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ShopCatalogClient
        initialQuery={qParam}
        title={qParam ? `Results for "${qParam}"` : "Search Collection"}
        subtitle={
          qParam
            ? "Filtered garments matching your search."
            : "Browse all pieces or enter a keyword above."
        }
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}
