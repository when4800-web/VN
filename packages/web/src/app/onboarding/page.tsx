"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Camera, Compass, Check } from "lucide-react";
import StarField from "@/components/ui/StarField";

const ACCOUNT_TYPES = [
  {
    id: "traveler",
    icon: Compass,
    title: "Traveler",
    desc: "I'm planning trips and want to discover amazing locations from real photos.",
    tags: ["Map Discovery", "Itinerary Builder", "Trip Intelligence"],
  },
  {
    id: "photographer",
    icon: Camera,
    title: "Photographer",
    desc: "I take travel photos and want to share them with full EXIF and location context.",
    tags: ["EXIF Publishing", "Gear Tags", "Creator Analytics"],
  },
];

const INTEREST_TAGS = [
  "Landscape", "Architecture", "Street", "Night Sky", "Wildlife",
  "Golden Hour", "Mountains", "Coastal", "Urban", "Desert",
  "Forests", "Waterfalls", "Temples", "Ruins", "Northern Lights",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [accountType, setAccountType] = useState<string | null>(null);
  const [interests, setInterests] = useState<string[]>([]);

  const toggleInterest = (tag: string) =>
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );

  const canContinue = step === 0 ? !!accountType : interests.length >= 3;

  const finish = () => router.push("/feed");

  return (
    <main className="min-h-screen bg-vn-bg flex items-center justify-center px-4 py-12 relative">
      <StarField />
      <div className="absolute inset-0 bg-vn-gradient-hero pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-xl"
      >
        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-10">
          {[0, 1].map((i) => (
            <div
              key={i}
              className={`rounded-full transition-all duration-300 ${
                i === step
                  ? "w-6 h-2 bg-vn-gold"
                  : i < step
                  ? "w-2 h-2 bg-vn-gold/60"
                  : "w-2 h-2 bg-vn-border"
              }`}
            />
          ))}
        </div>

        <div className="text-center mb-8">
          <Link href="/" className="font-display text-xl text-vn-gold">Velor Nuit</Link>
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="vn-card p-8"
            >
              <h2 className="font-display text-2xl mb-2 text-center">How will you use Velor Nuit?</h2>
              <p className="text-vn-text-muted text-sm text-center mb-8">
                This helps us personalise your experience
              </p>
              <div className="space-y-4">
                {ACCOUNT_TYPES.map(({ id, icon: Icon, title, desc, tags }) => (
                  <button
                    key={id}
                    onClick={() => setAccountType(id)}
                    className={`w-full p-5 rounded-vn-lg border-2 text-left transition-all duration-200 ${
                      accountType === id
                        ? "border-vn-gold bg-vn-gold/5"
                        : "border-vn-border hover:border-vn-text-muted bg-vn-surface"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-vn-md flex items-center justify-center flex-shrink-0 ${
                        accountType === id ? "bg-vn-gold/20 text-vn-gold" : "bg-vn-surface-2 text-vn-text-muted"
                      }`}>
                        <Icon size={20} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium">{title}</p>
                          {accountType === id && (
                            <Check size={16} className="text-vn-gold" />
                          )}
                        </div>
                        <p className="text-vn-text-muted text-sm leading-relaxed mb-3">{desc}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {tags.map((tag) => (
                            <span key={tag} className="vn-badge text-[10px] py-0.5">{tag}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(1)}
                disabled={!accountType}
                className="btn-gold w-full text-sm mt-6 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue →
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="vn-card p-8"
            >
              <h2 className="font-display text-2xl mb-2 text-center">What inspires you?</h2>
              <p className="text-vn-text-muted text-sm text-center mb-2">
                Select at least 3 travel styles
              </p>
              <p className="text-vn-text-dim text-xs text-center mb-8">
                {interests.length} selected {interests.length >= 3 && "✓"}
              </p>

              <div className="flex flex-wrap gap-2 justify-center mb-8">
                {INTEREST_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleInterest(tag)}
                    className={`px-4 py-2 rounded-full text-sm border transition-all duration-200 ${
                      interests.includes(tag)
                        ? "border-vn-gold bg-vn-gold/10 text-vn-gold"
                        : "border-vn-border text-vn-text-muted hover:border-vn-text-muted hover:text-vn-text"
                    }`}
                  >
                    {interests.includes(tag) && "✓ "}
                    {tag}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(0)}
                  className="btn-ghost flex-1 text-sm"
                >
                  ← Back
                </button>
                <button
                  onClick={finish}
                  disabled={!canContinue}
                  className="btn-gold flex-1 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Start Exploring 🌙
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </main>
  );
}
