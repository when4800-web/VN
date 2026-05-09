"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { useState } from "react";
import { Map, Compass, Upload, BookOpen, Menu, X } from "lucide-react";
import { clsx } from "clsx";

const NAV_LINKS = [
  { href: "/feed", label: "Feed", icon: Compass },
  { href: "/map", label: "Map", icon: Map },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/itineraries", label: "Itineraries", icon: BookOpen },
];

export default function Navbar() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={clsx(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-vn-bg/90 backdrop-blur-vn border-b border-vn-border shadow-vn-card"
            : "bg-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="font-display text-xl text-vn-gold hover:text-vn-gold-light transition-colors">
            Velor Nuit
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2 rounded-vn-md text-sm transition-all duration-200",
                  pathname === href
                    ? "text-vn-gold bg-vn-gold/10"
                    : "text-vn-text-muted hover:text-vn-text hover:bg-vn-surface"
                )}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/login" className="text-vn-text-muted text-sm hover:text-vn-text transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="btn-gold text-xs py-2 px-4">
              Join Free
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden text-vn-text-muted hover:text-vn-text transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed inset-0 z-40 bg-vn-bg/95 backdrop-blur-vn pt-20 px-6"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-4 py-4 rounded-vn-md border border-vn-border text-vn-text hover:border-vn-gold hover:text-vn-gold transition-all"
              >
                <Icon size={18} />
                <span className="font-medium">{label}</span>
              </Link>
            ))}
            <div className="mt-6 flex flex-col gap-3">
              <Link href="/login" className="btn-ghost text-center text-sm" onClick={() => setMobileOpen(false)}>
                Sign In
              </Link>
              <Link href="/register" className="btn-gold text-center text-sm" onClick={() => setMobileOpen(false)}>
                Join Free
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
}
