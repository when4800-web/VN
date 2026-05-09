"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/layouts/Navbar";
import { Upload, MapPin, Camera, Tag, ChevronRight, ChevronLeft, Check, Image, Info, Compass, Wrench } from "lucide-react";

const STEPS = [
  { id: 0, label: "Photo", icon: Image },
  { id: 1, label: "EXIF", icon: Camera },
  { id: 2, label: "Location", icon: MapPin },
  { id: 3, label: "Trip Details", icon: Info },
  { id: 4, label: "Caption", icon: Tag },
  { id: 5, label: "Gear", icon: Wrench },
];

export default function UploadPage() {
  const [step, setStep] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    caption: "",
    bestTimeOfDay: "",
    bestSeason: [] as string[],
    crowdLevel: "",
    accessibility: "",
    estimatedCost: "",
    permitRequired: false,
  });

  const handleFile = (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    setStep(1);
  };

  return (
    <main className="min-h-screen bg-vn-bg">
      <Navbar />
      <div className="pt-24 pb-16 px-4 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl mb-2">Share Your Shot</h1>
            <p className="text-vn-text-muted text-sm">Add the intelligence that turns a photo into a trip plan</p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-0 mb-10">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <button
                  onClick={() => preview && setStep(s.id)}
                  className={`flex flex-col items-center gap-1 group ${!preview && s.id > 0 ? "opacity-30 pointer-events-none" : ""}`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                    step === s.id ? "border-vn-gold bg-vn-gold text-vn-bg" :
                    step > s.id ? "border-vn-success bg-vn-success/10 text-vn-success" :
                    "border-vn-border text-vn-text-muted"
                  }`}>
                    {step > s.id ? <Check size={14} /> : <s.icon size={14} />}
                  </div>
                  <span className={`text-[10px] hidden sm:block ${step === s.id ? "text-vn-gold" : "text-vn-text-dim"}`}>
                    {s.label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <div className={`w-8 h-px mx-1 mb-5 transition-colors ${step > i ? "bg-vn-success/40" : "bg-vn-border"}`} />
                )}
              </div>
            ))}
          </div>

          {/* Step content */}
          <div className="vn-card p-8 min-h-[420px] flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex-1"
              >
                {step === 0 && <StepPhoto onFile={handleFile} />}
                {step === 1 && preview && <StepExif image={preview} />}
                {step === 2 && <StepLocation />}
                {step === 3 && <StepTripDetails formData={formData} setFormData={setFormData} />}
                {step === 4 && <StepCaption formData={formData} setFormData={setFormData} preview={preview} />}
                {step === 5 && <StepGear />}
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            {step > 0 && (
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-vn-border">
                <button onClick={() => setStep(step - 1)} className="btn-ghost flex items-center gap-2 text-sm">
                  <ChevronLeft size={16} /> Back
                </button>
                {step < STEPS.length - 1 ? (
                  <button onClick={() => setStep(step + 1)} className="btn-gold flex items-center gap-2 text-sm">
                    Continue <ChevronRight size={16} />
                  </button>
                ) : (
                  <button className="btn-gold flex items-center gap-2 text-sm">
                    <Upload size={16} /> Publish Post
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
}

function StepPhoto({ onFile }: { onFile: (f: File) => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[320px]">
      <label htmlFor="photo-input" className="cursor-pointer flex flex-col items-center gap-6 group">
        <div className="w-24 h-24 rounded-vn-xl border-2 border-dashed border-vn-border group-hover:border-vn-gold transition-colors flex items-center justify-center">
          <Image size={36} className="text-vn-text-muted group-hover:text-vn-gold transition-colors" />
        </div>
        <div className="text-center">
          <p className="text-vn-text font-medium mb-1">Drop your photo here</p>
          <p className="text-vn-text-muted text-sm">or click to browse — JPG, PNG, HEIC, WebP · Max 50MB</p>
        </div>
        <span className="btn-gold text-sm">Select Photo</span>
      </label>
      <input
        id="photo-input" type="file" className="hidden"
        accept="image/jpeg,image/png,image/heic,image/webp"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            onFile(e.target.files[0]);
          }
        }}
      />
    </div>
  );
}

function StepExif({ image }: { image: string }) {
  const MOCK_EXIF = { camera: "Detected: Sony A7IV", lens: "24-70mm f/2.8 G Master", focal: "35mm", aperture: "f/4", shutter: "1/250s", iso: "ISO 200", gps: "36.461°N, 25.376°E" };
  return (
    <div>
      <h3 className="font-display text-xl mb-1">EXIF Data Extracted</h3>
      <p className="text-vn-text-muted text-sm mb-6">Review and correct if needed</p>
      <div className="flex gap-6">
        <img src={image} alt="" className="w-32 h-32 object-cover rounded-vn-md flex-shrink-0" />
        <div className="grid grid-cols-2 gap-3 flex-1">
          {Object.entries(MOCK_EXIF).map(([k, v]) => (
            <div key={k}>
              <label className="vn-label">{k}</label>
              <input defaultValue={v} className="vn-input text-xs font-mono-vn" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StepLocation() {
  return (
    <div>
      <h3 className="font-display text-xl mb-1">Pin the Location</h3>
      <p className="text-vn-text-muted text-sm mb-6">Drag the pin to the exact spot</p>
      <div className="bg-vn-surface-2 border border-vn-border rounded-vn-lg h-52 flex items-center justify-center mb-4">
        <div className="text-center">
          <Compass size={32} className="text-vn-gold mx-auto mb-2" />
          <p className="text-vn-text-muted text-sm">Mapbox map loads here</p>
          <p className="text-vn-text-dim text-xs">GPS detected from EXIF: 36.461°N, 25.376°E</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="vn-label">Location Name</label><input defaultValue="Oia, Santorini" className="vn-input text-sm" /></div>
        <div><label className="vn-label">Country</label><input defaultValue="Greece" className="vn-input text-sm" /></div>
      </div>
    </div>
  );
}

function StepTripDetails({ formData, setFormData }: { formData: any, setFormData: any }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const TIMES = ["Golden Hour Morning", "Golden Hour Evening", "Blue Hour", "Midday", "Night"];
  const SEASONS = ["Spring", "Summer", "Autumn", "Winter", "Any"];
  const CROWDS = ["Low", "Moderate", "High"];
  const ACCESS = ["Easy", "Moderate", "Difficult", "Extreme"];

  const toggleSeason = (s: string) =>
    setFormData((p: any) => ({ ...p, bestSeason: p.bestSeason.includes(s) ? p.bestSeason.filter((x: string) => x !== s) : [...p.bestSeason, s] }));

  return (
    <div className="space-y-5">
      <h3 className="font-display text-xl mb-1">Trip Intelligence</h3>
      <div>
        <label className="vn-label">Best Time of Day</label>
        <div className="flex flex-wrap gap-2">
          {TIMES.map((t) => (
            <button key={t} onClick={() => setFormData((p: any) => ({ ...p, bestTimeOfDay: t }))}
              className={`vn-badge text-xs cursor-pointer ${formData.bestTimeOfDay === t ? "vn-badge-gold" : "hover:border-vn-text-muted"}`}>{t}</button>
          ))}
        </div>
      </div>
      <div>
        <label className="vn-label">Best Season (select all that apply)</label>
        <div className="flex flex-wrap gap-2">
          {SEASONS.map((s) => (
            <button key={s} onClick={() => toggleSeason(s)}
              className={`vn-badge text-xs cursor-pointer ${formData.bestSeason.includes(s) ? "vn-badge-gold" : "hover:border-vn-text-muted"}`}>{s}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="vn-label">Crowd Level</label>
          <div className="flex gap-2">
            {CROWDS.map((c) => (
              <button key={c} onClick={() => setFormData((p: any) => ({ ...p, crowdLevel: c }))}
                className={`vn-badge flex-1 justify-center text-xs cursor-pointer ${formData.crowdLevel === c ? "vn-badge-teal" : ""}`}>{c}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="vn-label">Estimated Cost / night</label>
          <input placeholder="$80" className="vn-input text-sm" value={formData.estimatedCost}
            onChange={(e) => setFormData((p: any) => ({ ...p, estimatedCost: e.target.value }))} />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <input type="checkbox" id="permit" checked={formData.permitRequired}
          onChange={(e) => setFormData((p: any) => ({ ...p, permitRequired: e.target.checked }))}
          className="w-4 h-4 accent-vn-gold" />
        <label htmlFor="permit" className="text-vn-text text-sm">Permit required to access this location</label>
      </div>
    </div>
  );
}

function StepCaption({ formData, setFormData, preview }: { formData: any, setFormData: any, preview: string | null }) {
  return (
    <div>
      <h3 className="font-display text-xl mb-6">Caption & Tags</h3>
      <div className="flex gap-4 mb-4">
        {preview && <img src={preview} alt="" className="w-24 h-24 object-cover rounded-vn-md flex-shrink-0" />}
        <div className="flex-1">
          <label className="vn-label">Caption</label>
          <textarea rows={4} placeholder="Tell the story behind this shot..."
            className="vn-input resize-none text-sm"
            value={formData.caption}
            onChange={(e) => setFormData((p: any) => ({ ...p, caption: e.target.value }))} />
        </div>
      </div>
      <div>
        <label className="vn-label">Tags</label>
        <input placeholder="#santorini #goldenhour #travel" className="vn-input text-sm" />
      </div>
    </div>
  );
}

function StepGear() {
  return (
    <div>
      <h3 className="font-display text-xl mb-1">Gear Used</h3>
      <p className="text-vn-text-muted text-sm mb-6">Help others know what equipment made this shot possible</p>
      <div className="space-y-4">
        {["Camera Body", "Lens", "Tripod / Accessories"].map((item) => (
          <div key={item} className="grid grid-cols-3 gap-3">
            <div><label className="vn-label">{item}</label><input placeholder="Brand" className="vn-input text-xs" /></div>
            <div><label className="vn-label">&nbsp;</label><input placeholder="Model" className="vn-input text-xs" /></div>
            <div><label className="vn-label">Affiliate Link</label><input placeholder="https://..." className="vn-input text-xs" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
