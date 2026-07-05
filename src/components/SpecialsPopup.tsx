import { useState, useEffect } from "react";
import { X, Sparkles, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Special } from "../types.js";

interface SpecialsPopupProps {
  specials: Special[];
  onAddToCart: (specialProduct: any) => void;
}

export default function SpecialsPopup({ specials, onAddToCart }: SpecialsPopupProps) {
  const [activeSpecial, setActiveSpecial] = useState<Special | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (specials.length === 0) return;

    // Grab the latest active special
    const special = specials[0];
    setActiveSpecial(special);

    const delayTimer = setTimeout(() => {
      setIsVisible(true);

      // Setup auto-close timer after display duration
      const durationTimer = setTimeout(() => {
        setIsVisible(false);
      }, special.displayDuration * 1000);

      return () => clearTimeout(durationTimer);
    }, special.displayDelay * 1000);

    return () => clearTimeout(delayTimer);
  }, [specials]);

  const handleClaimSpecial = () => {
    if (!activeSpecial) return;
    
    // Create a pseudo-product from the special so it can be added to the cart
    const specialAsProduct = {
      id: `special-${activeSpecial.id}`,
      name: `🔥 SPECIAL: ${activeSpecial.title}`,
      description: activeSpecial.description,
      price: activeSpecial.price || 0,
      image: activeSpecial.image,
      isAvailable: true,
      isFeatured: true,
      categoryId: "specials",
      sortOrder: 99,
    };

    onAddToCart(specialAsProduct);
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && activeSpecial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Dark overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsVisible(false)}
            className="fixed inset-0 bg-black cursor-pointer"
          />

          {/* Dialog Panel */}
          <motion.div
            initial={{ scale: 0.9, y: 50, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 50, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative w-full max-w-lg rounded-3xl overflow-hidden bg-[#0d0d0d] border border-[#D8A234]/30 shadow-2xl shadow-black p-1 z-10"
          >
            {/* Close Button */}
            <button
              onClick={() => setIsVisible(false)}
              className="absolute top-4 right-4 z-20 p-1.5 rounded-full bg-black/60 hover:bg-black text-gray-300 hover:text-white border border-white/10 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Content Container */}
            <div className="flex flex-col">
              {/* Product Image */}
              <div className="h-60 overflow-hidden relative">
                <img
                  src={activeSpecial.image}
                  alt={activeSpecial.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-transparent to-transparent" />
                
                {/* Special Tag badge */}
                <div className="absolute bottom-4 left-4 flex gap-2">
                  <span className="flex items-center gap-1 bg-[#D8A234] text-black text-xs font-bold uppercase px-3 py-1.5 rounded-full shadow-lg shadow-black/50 border border-[#D8A234]">
                    <Sparkles className="w-3.5 h-3.5 fill-black" />
                    Limited Special
                  </span>
                </div>
              </div>

              {/* Text Info */}
              <div className="p-8 text-center sm:text-left">
                <h3 className="font-display font-bold text-2xl sm:text-3xl text-white uppercase tracking-tight mb-3">
                  {activeSpecial.title}
                </h3>
                <p className="text-gray-400 text-sm font-sans leading-relaxed mb-6">
                  {activeSpecial.description}
                </p>

                {/* Pricing & CTA */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4 border-t border-white/5">
                  {activeSpecial.price && (
                    <div className="flex flex-col items-center sm:items-start">
                      <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Special Price</span>
                      <span className="font-mono text-2xl sm:text-3xl text-[#D8A234] font-extrabold gold-text-glow">
                        R {activeSpecial.price.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <button
                    onClick={handleClaimSpecial}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#D8A234] hover:bg-[#c2912a] text-black font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-xl transition-all cursor-pointer border border-[#D8A234] shadow-lg shadow-[#D8A234]/15"
                  >
                    <ShoppingBag className="w-4 h-4 text-black" />
                    Claim Special
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
