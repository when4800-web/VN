"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layouts/Navbar";
import { Grid, Map, BookOpen, Settings, UserPlus, Camera } from "lucide-react";

const PROFILE_TABS = ["Posts", "Map", "Collections", "Itineraries"] as const;

const MOCK_POSTS = [
  "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80",
  "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=80",
  "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=400&q=80",
  "https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5?w=400&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=80",
  "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&q=80",
  "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&q=80",
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400&q=80",
];

const MOCK_USER = {
  username: "alex_wanders",
  full_name: "Alex Wanderer",
  bio: "Chasing golden hours across 47 countries. Sony shooter. Available for editorial work.",
  location: "Barcelona, Spain",
  avatar: "https://i.pravatar.cc/120?img=1",
  cover: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
  is_verified: true, is_photographer: true,
  follower_count: 12400, following_count: 340, post_count: 247,
  website: "alexwanders.com",
};

export default function ProfilePage() {
  const [tab, setTab] = useState<(typeof PROFILE_TABS)[number]>("Posts");
  const isOwn = true; // mock: viewing own profile

  return (
    <main className="min-h-screen bg-vn-bg">
      <Navbar />
      <div className="pt-16">
        {/* ── Cover ─────────────────────────────────────────── */}
        <div className="relative h-52 md:h-72 overflow-hidden">
          <img src={MOCK_USER.cover} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-vn-bg via-vn-bg/40 to-transparent" />
        </div>

        {/* ── Header ────────────────────────────────────────── */}
        <div className="max-w-5xl mx-auto px-4 -mt-16 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end gap-6 mb-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <img src={MOCK_USER.avatar} alt="" className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-vn-bg object-cover" />
              {MOCK_USER.is_photographer && (
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-vn-gold rounded-full flex items-center justify-center border-2 border-vn-bg">
                  <Camera size={14} className="text-vn-bg" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-display text-2xl md:text-3xl">{MOCK_USER.full_name}</h1>
                    {MOCK_USER.is_verified && <span className="vn-badge-gold text-xs">✓ Verified</span>}
                  </div>
                  <p className="text-vn-text-muted text-sm">@{MOCK_USER.username} · {MOCK_USER.location}</p>
                </div>
                {isOwn ? (
                  <button className="btn-ghost flex items-center gap-2 text-sm">
                    <Settings size={15} /> Edit Profile
                  </button>
                ) : (
                  <button className="btn-gold flex items-center gap-2 text-sm">
                    <UserPlus size={15} /> Follow
                  </button>
                )}
              </div>

              {/* Bio */}
              <p className="text-vn-text text-sm mt-3 max-w-lg leading-relaxed">{MOCK_USER.bio}</p>
              {MOCK_USER.website && (
                <a href={`https://${MOCK_USER.website}`} className="text-vn-gold text-xs hover:text-vn-gold-light mt-1 inline-block">
                  {MOCK_USER.website}
                </a>
              )}

              {/* Stats */}
              <div className="flex gap-6 mt-4">
                {[
                  { label: "Posts", value: MOCK_USER.post_count.toLocaleString() },
                  { label: "Followers", value: MOCK_USER.follower_count.toLocaleString() },
                  { label: "Following", value: MOCK_USER.following_count.toLocaleString() },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="font-display text-xl text-vn-gold">{s.value}</p>
                    <p className="text-vn-text-muted text-xs">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Tabs ──────────────────────────────────────────── */}
          <div className="flex border-b border-vn-border mb-6">
            {PROFILE_TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`relative px-5 py-3 text-sm font-medium transition-colors ${
                  tab === t ? "text-vn-gold" : "text-vn-text-muted hover:text-vn-text"
                }`}
              >
                {t}
                {tab === t && (
                  <motion.div layoutId="profile-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-vn-gold rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* ── Grid ──────────────────────────────────────────── */}
          {tab === "Posts" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-3 gap-1 pb-12"
            >
              {MOCK_POSTS.map((src, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className="aspect-square overflow-hidden cursor-pointer group relative"
                >
                  <img src={src} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-vn-bg/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-vn-gold text-sm font-medium">♥ {Math.floor(Math.random() * 1000 + 100)}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {tab !== "Posts" && (
            <div className="flex items-center justify-center h-40 text-vn-text-muted text-sm">
              {tab} view — coming in Sprint 2
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
