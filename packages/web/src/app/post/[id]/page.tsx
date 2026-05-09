"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/layouts/Navbar";
import { MapPin, Heart, Bookmark, Share, Camera, Clock, Users, DollarSign, Tag, MessageCircle, Send } from "lucide-react";

const MOCK_POST = {
  image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200&q=90",
  location: "Oia, Santorini, Greece",
  user: { username: "alex_wanders", avatar: "https://i.pravatar.cc/48?img=1", full_name: "Alex Wanderer", is_verified: true },
  caption: "The blue domes at golden hour — worth every steep step of the 300m climb to get here. We arrived at 5pm to secure a spot, but it's absolutely worth the crowds for this light.",
  likes: 847, saves: 203, comments: 31,
  trip: { time: "Golden Hour Evening", season: "Spring", crowd: "High", accessibility: "Moderate", cost: "$45", permit: false },
  exif: { camera: "Sony A7IV", lens: "Sony 24-70mm f/2.8 G Master", focalLength: "35mm", aperture: "f/4", shutter: "1/250s", iso: "200" },
  gear: [
    { type: "Camera", brand: "Sony", model: "A7 IV", affiliate: "#" },
    { type: "Lens", brand: "Sony", model: "FE 24-70mm f/2.8 GM", affiliate: "#" },
    { type: "Tripod", brand: "Peak Design", model: "Travel Tripod", affiliate: "#" },
  ],
  comments_list: [
    { user: "mountain_luz", avatar: "https://i.pravatar.cc/32?img=5", text: "Stunning! What time did you go?", time: "2h ago" },
    { user: "tokyodreams", avatar: "https://i.pravatar.cc/32?img=3", text: "This is my next destination for sure.", time: "5h ago" },
  ],
};

export default function PostDetailPage() {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [comment, setComment] = useState("");

  return (
    <main className="min-h-screen bg-vn-bg">
      <Navbar />
      <div className="pt-16 max-w-5xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-[1fr_400px] gap-8">
          {/* ── Full Image ────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
            <div className="rounded-vn-xl overflow-hidden bg-vn-surface-2">
              <img src={MOCK_POST.image} alt={MOCK_POST.location} className="w-full object-cover" />
            </div>

            {/* User + actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={MOCK_POST.user.avatar} alt="" className="w-10 h-10 rounded-full border border-vn-border" />
                <div>
                  <p className="font-medium text-sm">{MOCK_POST.user.full_name}
                    {MOCK_POST.user.is_verified && <span className="ml-2 vn-badge-gold text-[10px] py-0.5">✓ Verified</span>}
                  </p>
                  <p className="text-vn-text-muted text-xs">@{MOCK_POST.user.username}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setLiked(!liked)} className={`flex items-center gap-1.5 text-sm transition-colors ${liked ? "text-vn-danger" : "text-vn-text-muted hover:text-vn-danger"}`}>
                  <Heart size={20} fill={liked ? "currentColor" : "none"} />{MOCK_POST.likes + (liked ? 1 : 0)}
                </button>
                <button onClick={() => setSaved(!saved)} className={`flex items-center gap-1.5 text-sm transition-colors ${saved ? "text-vn-gold" : "text-vn-text-muted hover:text-vn-gold"}`}>
                  <Bookmark size={20} fill={saved ? "currentColor" : "none"} />{MOCK_POST.saves}
                </button>
                <button className="text-vn-text-muted hover:text-vn-teal transition-colors">
                  <Share size={20} />
                </button>
              </div>
            </div>
          </motion.div>

          {/* ── Sidebar: all metadata ─────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-5 overflow-y-auto max-h-[85vh] pr-1"
          >
            {/* Location */}
            <div className="vn-card p-5">
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={15} className="text-vn-gold" />
                <p className="font-medium text-sm">{MOCK_POST.location}</p>
              </div>
              <div className="bg-vn-surface-2 rounded-vn-md h-28 flex items-center justify-center mt-3">
                <p className="text-vn-text-dim text-xs">Map mini-preview</p>
              </div>
            </div>

            {/* Caption */}
            <div className="vn-card p-5">
              <p className="text-vn-text text-sm leading-relaxed">{MOCK_POST.caption}</p>
            </div>

            {/* Trip Info */}
            <InfoSection title="Trip Intelligence">
              <div className="grid grid-cols-2 gap-3">
                <InfoItem icon={Clock} label="Best Time" value={MOCK_POST.trip.time} />
                <InfoItem icon={Users} label="Crowd" value={MOCK_POST.trip.crowd} />
                <InfoItem icon={DollarSign} label="Cost est." value={`$${MOCK_POST.trip.cost}/night`} />
                <InfoItem icon={Tag} label="Season" value={MOCK_POST.trip.season} />
              </div>
            </InfoSection>

            {/* Camera Info */}
            <InfoSection title="Camera & Settings">
              <div className="space-y-2 font-mono-vn text-xs text-vn-text-muted">
                <div className="flex justify-between"><span>Camera</span><span className="text-vn-text">{MOCK_POST.exif.camera}</span></div>
                <div className="flex justify-between"><span>Lens</span><span className="text-vn-text truncate ml-4">{MOCK_POST.exif.lens}</span></div>
                <div className="flex justify-between"><span>Focal Length</span><span className="text-vn-gold">{MOCK_POST.exif.focalLength}</span></div>
                <div className="flex justify-between"><span>Aperture</span><span className="text-vn-gold">{MOCK_POST.exif.aperture}</span></div>
                <div className="flex justify-between"><span>Shutter</span><span className="text-vn-gold">{MOCK_POST.exif.shutter}</span></div>
                <div className="flex justify-between"><span>ISO</span><span className="text-vn-gold">{MOCK_POST.exif.iso}</span></div>
              </div>
            </InfoSection>

            {/* Gear */}
            <InfoSection title="Gear Used">
              {MOCK_POST.gear.map((g) => (
                <div key={g.model} className="flex items-center justify-between py-2 border-b border-vn-border last:border-0">
                  <div>
                    <p className="text-xs text-vn-text-dim uppercase">{g.type}</p>
                    <p className="text-sm text-vn-text">{g.brand} {g.model}</p>
                  </div>
                  <a href={g.affiliate} className="vn-badge-gold text-xs">View →</a>
                </div>
              ))}
            </InfoSection>

            {/* Comments */}
            <InfoSection title={`Comments (${MOCK_POST.comments})`}>
              <div className="space-y-4">
                {MOCK_POST.comments_list.map((c) => (
                  <div key={c.user} className="flex gap-3">
                    <img src={c.avatar} alt="" className="w-7 h-7 rounded-full border border-vn-border flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-vn-gold mb-0.5">@{c.user}</p>
                      <p className="text-xs text-vn-text">{c.text}</p>
                      <p className="text-vn-text-dim text-[10px] mt-1">{c.time}</p>
                    </div>
                  </div>
                ))}
                <div className="flex gap-2 mt-4 pt-4 border-t border-vn-border">
                  <input
                    type="text" placeholder="Add a comment..."
                    className="vn-input text-xs flex-1"
                    value={comment} onChange={(e) => setComment(e.target.value)}
                  />
                  <button className="btn-gold p-2.5"><Send size={14} /></button>
                </div>
              </div>
            </InfoSection>
          </motion.div>
        </div>
      </div>
    </main>
  );
}

function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="vn-card p-5">
      <h3 className="text-xs font-medium text-vn-text-muted uppercase tracking-widest mb-4">{title}</h3>
      {children}
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon size={13} className="text-vn-gold flex-shrink-0" />
      <div>
        <p className="text-vn-text-dim text-[10px] uppercase">{label}</p>
        <p className="text-vn-text text-xs">{value}</p>
      </div>
    </div>
  );
}
