"use client";
import { useState } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import Navbar from "@/components/layouts/Navbar";
import { Plus, MapPin, Calendar, GripVertical, Trash2, Share, FileDown, Globe, Lock } from "lucide-react";

const MOCK_ITINERARIES = [
  { id: "1", title: "Greek Island Hopping", days: 14, stops: 8, is_public: true, cover: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&q=80" },
  { id: "2", title: "Swiss Alps Photography Tour", days: 7, stops: 5, is_public: false, cover: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80" },
];

const INITIAL_STOPS = [
  { id: "s1", title: "Athens Arrival", location: "Athens, Greece", day: 1, notes: "Land at ATH, head to Plaka" },
  { id: "s2", title: "Mykonos Ferry", location: "Mykonos, Greece", day: 2, notes: "Early morning ferry from Piraeus" },
  { id: "s3", title: "Santorini Sunset", location: "Oia, Santorini", day: 5, notes: "The famous blue dome shots" },
];

export default function ItinerariesPage() {
  const [view, setView] = useState<"list" | "builder">("list");
  const [stops, setStops] = useState(INITIAL_STOPS);
  const [buildTitle, setBuildTitle] = useState("My New Trip");

  return (
    <main className="min-h-screen bg-vn-bg">
      <Navbar />
      <div className="pt-24 pb-16 max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl mb-1">Itineraries</h1>
            <p className="text-vn-text-muted text-sm">Build, share, and export your trip plans</p>
          </div>
          <button onClick={() => setView("builder")} className="btn-gold flex items-center gap-2 text-sm">
            <Plus size={16} /> New Itinerary
          </button>
        </div>

        <AnimatePresence mode="wait">
          {view === "list" ? (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="grid md:grid-cols-2 gap-6">
                {MOCK_ITINERARIES.map((it, i) => (
                  <motion.div
                    key={it.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => setView("builder")}
                    className="vn-card overflow-hidden cursor-pointer group"
                  >
                    <div className="relative h-44 overflow-hidden">
                      <img src={it.cover} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-vn-bg/80 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="flex items-center gap-2 mb-1">
                          {it.is_public ? <Globe size={12} className="text-vn-teal" /> : <Lock size={12} className="text-vn-text-muted" />}
                          <span className="text-xs text-vn-text-muted">{it.is_public ? "Public" : "Private"}</span>
                        </div>
                        <h3 className="font-display text-lg text-white">{it.title}</h3>
                      </div>
                    </div>
                    <div className="p-4 flex gap-4">
                      <div className="flex items-center gap-1.5 text-xs text-vn-text-muted">
                        <Calendar size={13} className="text-vn-gold" />{it.days} days
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-vn-text-muted">
                        <MapPin size={13} className="text-vn-gold" />{it.stops} stops
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* New itinerary placeholder */}
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  onClick={() => setView("builder")}
                  className="border-2 border-dashed border-vn-border rounded-vn-xl h-56 flex flex-col items-center justify-center gap-3 hover:border-vn-gold transition-colors group"
                >
                  <div className="w-12 h-12 rounded-full bg-vn-gold/10 border border-vn-gold/30 flex items-center justify-center group-hover:bg-vn-gold/20 transition-colors">
                    <Plus size={20} className="text-vn-gold" />
                  </div>
                  <p className="text-vn-text-muted text-sm">Build a new itinerary</p>
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="builder" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="grid lg:grid-cols-[1fr_360px] gap-8">
                {/* Builder */}
                <div className="vn-card p-6">
                  <div className="flex items-center justify-between mb-6">
                    <input
                      value={buildTitle}
                      onChange={(e) => setBuildTitle(e.target.value)}
                      className="font-display text-2xl bg-transparent border-b border-vn-border focus:border-vn-gold outline-none pb-1 w-full mr-4"
                    />
                    <button onClick={() => setView("list")} className="text-vn-text-muted text-sm hover:text-vn-text">← Back</button>
                  </div>

                  <p className="text-vn-text-muted text-xs uppercase tracking-widest mb-4">Stops — drag to reorder</p>

                  <Reorder.Group axis="y" values={stops} onReorder={setStops} className="space-y-3">
                    {stops.map((stop) => (
                      <Reorder.Item key={stop.id} value={stop}>
                        <div className="vn-card !rounded-vn-md p-4 flex gap-3 cursor-grab active:cursor-grabbing">
                          <GripVertical size={18} className="text-vn-text-dim flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span className="vn-badge text-[10px] py-0.5">Day {stop.day}</span>
                                <p className="font-medium text-sm">{stop.title}</p>
                              </div>
                              <button className="text-vn-text-dim hover:text-vn-danger transition-colors">
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-vn-text-muted">
                              <MapPin size={11} className="text-vn-gold" />{stop.location}
                            </div>
                            {stop.notes && <p className="text-vn-text-dim text-xs mt-1">{stop.notes}</p>}
                          </div>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>

                  <button className="btn-ghost w-full text-sm flex items-center justify-center gap-2 mt-4">
                    <Plus size={16} /> Add Stop
                  </button>
                </div>

                {/* Map + Actions */}
                <div className="space-y-4">
                  <div className="vn-card p-4">
                    <div className="bg-vn-surface-2 rounded-vn-md h-56 flex items-center justify-center mb-4">
                      <div className="text-center">
                        <MapPin size={28} className="text-vn-gold mx-auto mb-2" />
                        <p className="text-vn-text-muted text-xs">Route map with Mapbox Directions</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <span className="vn-badge text-xs"><Calendar size={11} /> 14 days</span>
                      <span className="vn-badge text-xs"><MapPin size={11} /> {stops.length} stops</span>
                    </div>
                  </div>

                  <div className="vn-card p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-vn-text">Visibility</span>
                      <div className="flex gap-2">
                        <button className="vn-badge-gold text-xs"><Globe size={10} /> Public</button>
                        <button className="vn-badge text-xs"><Lock size={10} /> Private</button>
                      </div>
                    </div>
                    <button className="btn-gold w-full text-sm">Save Itinerary</button>
                    <button className="btn-ghost w-full text-sm flex items-center justify-center gap-2">
                      <Share size={15} /> Share Link
                    </button>
                    <button className="btn-ghost w-full text-sm flex items-center justify-center gap-2">
                      <FileDown size={15} /> Export PDF
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
