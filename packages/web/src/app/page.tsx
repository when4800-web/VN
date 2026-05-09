"use client";
import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import Navbar from "@/components/layouts/Navbar";
import StarField from "@/components/ui/StarField";

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroY = useTransform(scrollY, [0, 400], [0, -80]);

  return (
    <main className="min-h-screen bg-vn-bg overflow-x-hidden">
      <StarField />
      <Navbar />

      {/* ── Hero Section ─────────────────────────────────────────────────── */}
      <motion.section
        ref={containerRef}
        style={{ opacity: heroOpacity, y: heroY }}
        className="relative min-h-screen flex flex-col items-center justify-center text-center px-6"
      >
        {/* Radial glow */}
        <div className="absolute inset-0 bg-vn-gradient-hero pointer-events-none" />

        {/* Gold top line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
          className="w-px h-24 bg-gradient-to-b from-transparent to-vn-gold mx-auto mb-12"
        />

        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="vn-badge-gold mb-6 tracking-widest text-xs uppercase"
        >
          Travel Photography Reimagined
        </motion.p>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7, ease: "easeOut" }}
          className="font-display text-5xl md:text-7xl lg:text-8xl font-medium leading-[1.05] mb-6 max-w-5xl"
        >
          Where{" "}
          <em className="text-gold-gradient not-italic">beautiful photos</em>
          <br />
          become trip plans
        </motion.h1>

        {/* Sub */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          className="text-vn-text-muted text-lg md:text-xl max-w-2xl leading-relaxed mb-12"
        >
          Map-first travel discovery with real GPS pins, EXIF data, crowd levels,
          and itinerary building — not an algorithm feed.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.2 }}
          className="flex flex-col sm:flex-row gap-4 items-center"
        >
          <Link href="/register" className="btn-gold text-sm tracking-wide">
            Start Exploring — Free
          </Link>
          <Link href="/map" className="btn-ghost text-sm tracking-wide">
            Browse the Map
          </Link>
        </motion.div>

        {/* Bottom scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.0 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
        >
          <p className="text-vn-text-dim text-xs tracking-widest uppercase">Scroll to discover</p>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-px h-8 bg-gradient-to-b from-vn-gold/60 to-transparent"
          />
        </motion.div>
      </motion.section>

      {/* ── Value Props ───────────────────────────────────────────────────── */}
      <section className="py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h2 className="font-display text-4xl md:text-5xl font-medium mb-4">
              Not just another photo app
            </h2>
            <p className="text-vn-text-muted text-lg max-w-xl mx-auto">
              Every image carries the intelligence you need to replicate the shot.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {VALUE_PROPS.map((prop, i) => (
              <motion.div
                key={prop.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.15 }}
                className="vn-card p-8 group"
              >
                <div className="w-12 h-12 rounded-vn-md bg-vn-gold/10 border border-vn-gold/20 flex items-center justify-center mb-6 group-hover:bg-vn-gold/20 transition-colors duration-300">
                  <span className="text-vn-gold text-xl">{prop.icon}</span>
                </div>
                <h3 className="font-display text-xl mb-3">{prop.title}</h3>
                <p className="text-vn-text-muted text-sm leading-relaxed">{prop.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comparison Table ──────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-vn-surface">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-3xl md:text-4xl font-medium mb-4">
              Instagram shows. <em className="text-gold-gradient">Velor Nuit does.</em>
            </h2>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="overflow-hidden rounded-vn-lg border border-vn-border"
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-vn-border">
                  <th className="text-left p-5 text-vn-text-muted font-medium">Feature</th>
                  <th className="p-5 text-vn-text-muted font-medium text-center">Instagram</th>
                  <th className="p-5 text-vn-gold font-medium text-center">Velor Nuit</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr key={row.feature} className={i % 2 === 0 ? "bg-vn-bg/40" : ""}>
                    <td className="p-5 text-vn-text">{row.feature}</td>
                    <td className="p-5 text-center text-vn-text-muted">{row.instagram}</td>
                    <td className="p-5 text-center text-vn-gold font-medium">{row.vn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </section>

      {/* ── CTA Footer ────────────────────────────────────────────────────── */}
      <section className="py-32 px-6 text-center relative">
        <div className="absolute inset-0 bg-vn-gradient-hero pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative z-10 max-w-2xl mx-auto"
        >
          <h2 className="font-display text-4xl md:text-5xl font-medium mb-6">
            Ready to plan your next adventure?
          </h2>
          <p className="text-vn-text-muted mb-10">
            Join photographers and travelers building the world&apos;s most useful travel photo library.
          </p>
          <Link href="/register" className="btn-gold text-sm tracking-wide inline-block">
            Create Free Account
          </Link>
        </motion.div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="border-t border-vn-border py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-display text-vn-gold text-lg">Velor Nuit</p>
          <p className="text-vn-text-dim text-xs">
            © {new Date().getFullYear()} Velor Nuit. The velvet night awaits.
          </p>
          <div className="flex gap-6 text-xs text-vn-text-muted">
            <Link href="/privacy" className="hover:text-vn-gold transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-vn-gold transition-colors">Terms</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

const VALUE_PROPS = [
  {
    icon: "📍",
    title: "Exact GPS Intelligence",
    desc: "Every photo carries the precise location pin, best time of day, season, crowd level, and accessibility rating.",
  },
  {
    icon: "🗺️",
    title: "Map-First Discovery",
    desc: "Browse geography, not hashtags. Zoom into any corner of the world and see real travel photography from there.",
  },
  {
    icon: "🧳",
    title: "Itinerary Builder",
    desc: "Turn saved photos into multi-day trip plans with Mapbox routing, day assignment, and PDF export.",
  },
  {
    icon: "📷",
    title: "Full EXIF + Gear Data",
    desc: "Camera, lens, focal length, aperture, ISO — all extracted automatically. Replicate the exact shot.",
  },
  {
    icon: "🌙",
    title: "No Algorithmic Feed",
    desc: "Chronological by default. Quality rises through community curation — not paid reach or black-box ranking.",
  },
  {
    icon: "✨",
    title: "Creator Tools",
    desc: "Gear tags with affiliate links, photographer verification, collections, and analytics dashboards.",
  },
];

const COMPARISON = [
  { feature: "Photo of Santorini", instagram: "Pretty image", vn: "GPS pin + best time + crowd level" },
  { feature: "Discovery", instagram: "Hashtag search", vn: "Map-first, geography-based" },
  { feature: "What you can do", instagram: "Like and comment", vn: "Build trip, export PDF" },
  { feature: "Feed order", instagram: "Algorithm-driven", vn: "Chronological + intent-based" },
  { feature: "Camera data", instagram: "None", vn: "Full EXIF + gear tags" },
  { feature: "Trip planning", instagram: "Screenshot and guess", vn: "Built-in itinerary builder" },
];
