"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/layouts/Navbar";
import { MapPin, Heart, Bookmark, MessageCircle, Clock, Users, DollarSign, ChevronDown, Camera } from "lucide-react";

const TABS = ["Following", "Discover", "Trending", "Seasonal"] as const;

const MOCK_POSTS = [
  {
    id: "1",
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80",
    location: "Oia, Santorini, Greece",
    user: { username: "alex_wanders", avatar: "https://i.pravatar.cc/40?img=1" },
    caption: "The blue domes at golden hour — worth every steep step to get here.",
    likes: 847, saves: 203, comments: 31,
    trip: { time: "Golden Hour Evening", season: "Spring", crowd: "High", cost: "$45/night" },
    exif: { camera: "Sony A7IV", lens: "24-70mm f/2.8", settings: "f/4 · 1/250 · ISO 200" },
  },
  {
    id: "2",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
    location: "Lauterbrunnen Valley, Switzerland",
    user: { username: "mountain_luz", avatar: "https://i.pravatar.cc/40?img=5" },
    caption: "73 waterfalls in one valley. The Bernese Alps never disappoint.",
    likes: 1204, saves: 456, comments: 87,
    trip: { time: "Midday", season: "Summer", crowd: "Moderate", cost: "$120/night" },
    exif: { camera: "Canon R5", lens: "16-35mm f/2.8", settings: "f/8 · 1/500 · ISO 100" },
  },
  {
    id: "3",
    image: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80",
    location: "Kyoto, Japan",
    user: { username: "tokyodreams", avatar: "https://i.pravatar.cc/40?img=3" },
    caption: "Fushimi Inari at 5am. Two hours before the crowds arrive.",
    likes: 2341, saves: 891, comments: 143,
    trip: { time: "Blue Hour", season: "Autumn", crowd: "Low", cost: "$80/night" },
    exif: { camera: "Nikon Z7II", lens: "14-24mm f/2.8", settings: "f/2.8 · 1/15 · ISO 3200" },
  },
];

export default function FeedPage() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Discover");
  const [expandedTrip, setExpandedTrip] = useState<string | null>(null);

  return (
    <main className="min-h-screen bg-vn-bg">
      <Navbar />
      <div className="pt-16">
        {/* ── Sticky filter bar ─────────────────────────────── */}
        <div className="sticky top-16 z-30 bg-vn-bg/90 backdrop-blur-vn border-b border-vn-border">
          <div className="max-w-lg mx-auto px-4 flex gap-1 py-3">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative flex-1 text-xs font-medium py-2 px-3 rounded-vn-sm transition-all ${
                  activeTab === tab ? "text-vn-gold" : "text-vn-text-muted hover:text-vn-text"
                }`}
              >
                {activeTab === tab && (
                  <motion.div layoutId="feed-tab" className="absolute inset-0 bg-vn-gold/10 rounded-vn-sm border border-vn-gold/20" />
                )}
                <span className="relative">{tab}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Posts ─────────────────────────────────────────── */}
        <div className="max-w-lg mx-auto px-4 py-6 space-y-8">
          {MOCK_POSTS.map((post, i) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="vn-card overflow-hidden !rounded-vn-xl"
            >
              {/* Photo — 4:5 */}
              <div className="relative aspect-[4/5] overflow-hidden bg-vn-surface-2">
                <img src={post.image} alt={post.location} className="w-full h-full object-cover" />
                {/* Location overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={13} className="text-vn-gold" />
                    <span className="text-white text-xs font-medium">{post.location}</span>
                  </div>
                </div>
              </div>

              {/* Meta */}
              <div className="p-4">
                {/* User row */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <img src={post.user.avatar} alt="" className="w-8 h-8 rounded-full border border-vn-border" />
                    <span className="text-sm font-medium text-vn-text">@{post.user.username}</span>
                  </div>
                  <div className="flex gap-3">
                    <button className="text-vn-text-muted hover:text-vn-danger transition-colors flex items-center gap-1">
                      <Heart size={18} /><span className="text-xs">{post.likes}</span>
                    </button>
                    <button className="text-vn-text-muted hover:text-vn-gold transition-colors flex items-center gap-1">
                      <Bookmark size={18} /><span className="text-xs">{post.saves}</span>
                    </button>
                    <button className="text-vn-text-muted hover:text-vn-teal transition-colors flex items-center gap-1">
                      <MessageCircle size={18} /><span className="text-xs">{post.comments}</span>
                    </button>
                  </div>
                </div>

                {/* Caption */}
                <p className="text-vn-text text-sm leading-relaxed mb-3 line-clamp-2">{post.caption}</p>

                {/* Trip info drawer */}
                <button
                  onClick={() => setExpandedTrip(expandedTrip === post.id ? null : post.id)}
                  className="flex items-center gap-2 text-xs text-vn-gold hover:text-vn-gold-light transition-colors w-full"
                >
                  <span>Trip Info</span>
                  <motion.div animate={{ rotate: expandedTrip === post.id ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown size={14} />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {expandedTrip === post.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 pt-3 border-t border-vn-border grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2">
                          <Clock size={13} className="text-vn-gold" />
                          <div>
                            <p className="text-vn-text-dim text-[10px] uppercase">Best Time</p>
                            <p className="text-vn-text text-xs">{post.trip.time}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={13} className="text-vn-teal" />
                          <div>
                            <p className="text-vn-text-dim text-[10px] uppercase">Crowd</p>
                            <p className="text-vn-text text-xs">{post.trip.crowd}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign size={13} className="text-vn-success" />
                          <div>
                            <p className="text-vn-text-dim text-[10px] uppercase">Cost</p>
                            <p className="text-vn-text text-xs">{post.trip.cost}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Camera size={13} className="text-vn-text-muted" />
                          <div>
                            <p className="text-vn-text-dim text-[10px] uppercase">Camera</p>
                            <p className="text-vn-text font-mono-vn text-[10px]">{post.exif.settings}</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </main>
  );
}
