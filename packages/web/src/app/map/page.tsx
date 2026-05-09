"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/layouts/Navbar";
import { Search, Filter, X, MapPin, Clock, Users, Mountain } from "lucide-react";

const MOCK_PINS = [
  { id: "1", lat: 36.461, lng: 25.376, location: "Santorini, Greece", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=300&q=80", user: "alex_wanders" },
  { id: "2", lat: 46.557, lng: 7.908, location: "Lauterbrunnen, Switzerland", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&q=80", user: "mountain_luz" },
  { id: "3", lat: 34.967, lng: 135.773, location: "Kyoto, Japan", image: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=300&q=80", user: "tokyodreams" },
];

export default function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [selectedPin, setSelectedPin] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [mapboxError, setMapboxError] = useState(false);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token || !mapRef.current) {
      setMapboxError(true);
      setMapLoaded(true);
      return;
    }
    import("mapbox-gl").then((mapboxgl) => {
      mapboxgl.default.accessToken = token;
      const map = new mapboxgl.default.Map({
        container: mapRef.current!,
        style: "mapbox://styles/mapbox/dark-v11",
        center: [20, 40],
        zoom: 3,
      });
      map.on("load", () => setMapLoaded(true));
      return () => map.remove();
    });
  }, []);

  const selectedPost = MOCK_PINS.find((p) => p.id === selectedPin);

  return (
    <main className="h-screen bg-vn-bg flex flex-col overflow-hidden">
      <Navbar />
      <div className="flex-1 relative pt-16">
        {/* ── Map Container ──────────────────────────────────── */}
        <div ref={mapRef} className="absolute inset-0" />

        {/* Fallback map visualization when no Mapbox token */}
        {mapboxError && (
          <div className="absolute inset-0 bg-vn-bg flex items-center justify-center">
            <div className="text-center max-w-md px-6">
              <div className="w-20 h-20 rounded-full bg-vn-gold/10 border border-vn-gold/30 flex items-center justify-center mx-auto mb-6">
                <MapPin size={32} className="text-vn-gold" />
              </div>
              <h2 className="font-display text-2xl mb-3">Map Explorer</h2>
              <p className="text-vn-text-muted text-sm mb-6">
                Add your Mapbox token to <code className="text-vn-gold font-mono-vn text-xs">.env.local</code> to enable the live map.
              </p>
              <code className="block text-left bg-vn-surface border border-vn-border rounded-vn-md p-4 text-xs font-mono-vn text-vn-gold">
                NEXT_PUBLIC_MAPBOX_TOKEN=pk.ey...
              </code>

              {/* Mock pins on a grid */}
              <div className="mt-10 grid grid-cols-3 gap-3">
                {MOCK_PINS.map((pin) => (
                  <button key={pin.id} onClick={() => setSelectedPin(pin.id === selectedPin ? null : pin.id)}
                    className="vn-card p-3 text-left hover:border-vn-gold/40 transition-colors">
                    <img src={pin.image} alt="" className="w-full aspect-square object-cover rounded-vn-sm mb-2" />
                    <p className="text-xs text-vn-text-muted truncate">{pin.location}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Search bar overlay ─────────────────────────────── */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-20">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-vn-text-muted" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search by city, country, region..."
              className="vn-input pl-10 pr-10 text-sm shadow-vn-card"
            />
            {searchValue && (
              <button onClick={() => setSearchValue("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-vn-text-muted">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* ── Filter button ──────────────────────────────────── */}
        <button
          onClick={() => setFilterOpen(!filterOpen)}
          className="absolute top-4 right-4 z-20 bg-vn-surface border border-vn-border rounded-vn-md p-3 hover:border-vn-gold transition-colors shadow-vn-card"
        >
          <Filter size={18} className="text-vn-text-muted" />
        </button>

        {/* ── Filter Drawer ──────────────────────────────────── */}
        <AnimatePresence>
          {filterOpen && (
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 bottom-0 w-80 z-30 bg-vn-bg/95 backdrop-blur-vn border-l border-vn-border p-6 pt-20"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-lg">Filters</h3>
                <button onClick={() => setFilterOpen(false)}><X size={18} className="text-vn-text-muted" /></button>
              </div>
              <div className="space-y-6">
                <FilterGroup label="Season" options={["Any", "Spring", "Summer", "Autumn", "Winter"]} />
                <FilterGroup label="Time of Day" options={["Any", "Golden Hour", "Blue Hour", "Midday", "Night"]} />
                <FilterGroup label="Accessibility" options={["Any", "Easy", "Moderate", "Difficult", "Extreme"]} />
                <FilterGroup label="Crowd Level" options={["Any", "Low", "Moderate", "High"]} />
              </div>
              <button className="btn-gold w-full text-sm mt-8">Apply Filters</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Pin card preview ───────────────────────────────── */}
        <AnimatePresence>
          {selectedPin && selectedPost && (
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-full max-w-sm px-4"
            >
              <div className="vn-card overflow-hidden flex gap-3 p-3">
                <img src={selectedPost.image} alt="" className="w-20 h-20 object-cover rounded-vn-sm flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 mb-1">
                    <MapPin size={12} className="text-vn-gold flex-shrink-0" />
                    <p className="text-xs text-vn-text truncate">{selectedPost.location}</p>
                  </div>
                  <p className="text-vn-text-muted text-xs">@{selectedPost.user}</p>
                  <button className="btn-gold text-xs py-1.5 px-3 mt-3">View Post</button>
                </div>
                <button onClick={() => setSelectedPin(null)} className="text-vn-text-muted hover:text-vn-text">
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function FilterGroup({ label, options }: { label: string; options: string[] }) {
  const [selected, setSelected] = useState(options[0]);
  return (
    <div>
      <p className="vn-label mb-3">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => setSelected(opt)}
            className={`vn-badge text-xs cursor-pointer transition-all ${
              selected === opt ? "vn-badge-gold" : "hover:border-vn-text-muted"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
