import { motion } from "motion/react";
import { ChevronRight, PhoneCall } from "lucide-react";
import { HeroConfig, WebsiteSettings } from "../types.js";

interface HeroProps {
  hero: HeroConfig | null;
  settings: WebsiteSettings | null;
}

export default function Hero({ hero, settings }: HeroProps) {
  const bgImage = hero?.bgImage || "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=1600";
  const title = hero?.title || "FLAME-GRILLED MASTERPIECES";
  const subtitle = hero?.subtitle || "Taste the true spirit of South African grill. Cooked over open flames with love, passion, and the finest local spices.";
  const btnText = hero?.btnText || "Explore Our Menu";
  const btnLink = hero?.btnLink || "#menu";

  const handleScroll = (href: string) => {
    const target = document.querySelector(href);
    target?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black"
    >
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <div
          className="w-full h-full bg-cover bg-center transition-all duration-700 filter brightness-[0.35]"
          style={{ backgroundImage: `url(${bgImage})` }}
        />
        {/* Luxury Vignette and Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-[#0d0d0d]/40 to-black/70" />
        <div className="absolute inset-0 bg-radial-vignette opacity-50 pointer-events-none" />
      </div>

      {/* Decorative Gold Grid Glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#D8A234]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#E05A16]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Content Card */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-center"
        >
          {/* Slogan Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D8A234]/30 bg-[#D8A234]/5 text-[#D8A234] text-xs font-semibold tracking-[0.25em] uppercase mb-8 font-sans shadow-lg shadow-black/30">
            <span className="h-1.5 w-1.5 bg-[#D8A234] rounded-full animate-ping" />
            {settings?.slogan || "Family, Umdeni!"}
          </div>

          {/* Headline Display Heading */}
          <h1 className="font-display font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-white mb-6 leading-[1.05] uppercase">
            {title.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="text-[#D8A234] gold-text-glow font-extrabold italic">
              {title.split(" ").slice(-1)[0]}
            </span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-gray-300 font-sans font-light leading-relaxed mb-12">
            {subtitle}
          </p>

          {/* Call To Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
            {/* Primary CTA */}
            <button
              onClick={() => handleScroll(btnLink)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#D8A234] hover:bg-[#c2912a] text-black font-sans font-bold text-sm tracking-wider uppercase px-8 py-4 rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-[#D8A234]/20 hover:shadow-[#D8A234]/35 cursor-pointer border border-[#D8A234]"
            >
              {btnText}
              <ChevronRight className="w-4 h-4 text-black stroke-[3]" />
            </button>

            {/* Secondary CTA */}
            <a
              href={`tel:${settings?.phone || "+27111234567"}`}
              className="w-full sm:w-auto flex items-center justify-center gap-2 border border-white/10 hover:border-[#D8A234]/50 bg-white/5 hover:bg-[#D8A234]/5 text-white font-sans font-semibold text-sm tracking-wider uppercase px-8 py-4 rounded-xl transition-all cursor-pointer shadow-lg shadow-black/20"
            >
              <PhoneCall className="w-4 h-4 text-[#D8A234]" />
              Call To Order
            </a>
          </div>
        </motion.div>
      </div>

      {/* Floating Scroll Down Arrow */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 hidden sm:block">
        <motion.button
          onClick={() => handleScroll("#menu")}
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-gray-400 hover:text-[#D8A234] transition-colors"
        >
          <span className="text-[10px] uppercase tracking-[0.25em] block mb-2 font-mono">Scroll Down</span>
          <div className="w-5 h-8 border border-gray-500 rounded-full mx-auto flex justify-center pt-1.5">
            <div className="w-1 h-2 bg-[#D8A234] rounded-full" />
          </div>
        </motion.button>
      </div>
    </div>
  );
}
