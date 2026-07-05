import { useState, useEffect, useRef } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Testimonial } from "../types.js";

interface ReviewsProps {
  testimonials: Testimonial[];
}

export default function Reviews({ testimonials }: ReviewsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-play interval
  useEffect(() => {
    if (testimonials.length <= 1) return;
    
    const startAutoplay = () => {
      timerRef.current = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % testimonials.length);
      }, 5000);
    };

    startAutoplay();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [testimonials]);

  const handleManualNav = (delta: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    let nextIndex = activeIndex + delta;
    if (nextIndex < 0) nextIndex = testimonials.length - 1;
    if (nextIndex >= testimonials.length) nextIndex = 0;
    
    setActiveIndex(nextIndex);
  };

  // Double testimonials array for infinite ticker effect (for widescreen design)
  const tickerItems = [...testimonials, ...testimonials, ...testimonials];

  return (
    <section id="reviews" className="py-24 bg-[#0d0d0d] border-t border-white/5 overflow-hidden relative">
      <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-[#D8A234]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center mb-16">
          <span className="text-[#D8A234] text-xs font-mono tracking-[0.3em] uppercase block mb-3">Loved by Locals</span>
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-white uppercase tracking-tight">
            WHAT UMDENI <span className="text-[#D8A234] gold-text-glow font-extrabold italic">SAYS</span>
          </h2>
          <div className="w-16 h-1 bg-[#D8A234] mx-auto mt-4 rounded-full" />
        </div>

        {testimonials.length > 0 ? (
          <div className="space-y-16">
            {/* Draggable Active Carousel (Best for reading individual reviews on desktop/mobile) */}
            <div className="max-w-3xl mx-auto relative px-4 sm:px-12">
              <AnimatePresence mode="wait">
                {testimonials.map((test, index) => {
                  if (index !== activeIndex) return null;
                  return (
                    <motion.div
                      key={test.id}
                      initial={{ opacity: 0, x: 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -40 }}
                      transition={{ duration: 0.4 }}
                      className="glass-panel p-8 sm:p-12 rounded-3xl relative text-center border border-white/5"
                    >
                      {/* Quote Mark Icon */}
                      <Quote className="w-12 h-12 text-[#D8A234]/15 mx-auto mb-6 rotate-180" />

                      {/* Stars */}
                      <div className="flex justify-center gap-1 mb-6">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-5 h-5 ${
                              i < test.rating
                                ? "fill-[#D8A234] text-[#D8A234] gold-text-glow"
                                : "text-gray-600"
                            }`}
                          />
                        ))}
                      </div>

                      {/* Review Comment */}
                      <p className="text-gray-200 text-base sm:text-lg md:text-xl font-sans italic font-light leading-relaxed mb-8">
                        "{test.comment}"
                      </p>

                      {/* Reviewer Name */}
                      <div className="flex flex-col items-center">
                        <span className="font-display font-semibold text-white tracking-wider uppercase text-sm sm:text-base">
                          {test.name}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mt-1">
                          Verified Diner
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Navigation Arrows */}
              {testimonials.length > 1 && (
                <>
                  <button
                    onClick={() => handleManualNav(-1)}
                    className="absolute top-1/2 -translate-y-1/2 left-0 sm:-left-4 p-2.5 rounded-full border border-white/10 hover:border-[#D8A234] bg-[#0d0d0d] hover:bg-white/5 text-gray-400 hover:text-white transition-colors cursor-pointer z-10"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleManualNav(1)}
                    className="absolute top-1/2 -translate-y-1/2 right-0 sm:-right-4 p-2.5 rounded-full border border-white/10 hover:border-[#D8A234] bg-[#0d0d0d] hover:bg-white/5 text-gray-400 hover:text-white transition-colors cursor-pointer z-10"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Paging Indicators */}
            {testimonials.length > 1 && (
              <div className="flex justify-center gap-2">
                {testimonials.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (timerRef.current) clearInterval(timerRef.current);
                      setActiveIndex(idx);
                    }}
                    className={`h-1.5 transition-all rounded-full cursor-pointer ${
                      idx === activeIndex ? "w-8 bg-[#D8A234]" : "w-2 bg-gray-700"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Infinite Rolling Ticker for ambient branding look (Widescreen) */}
            <div className="relative w-full overflow-hidden py-4 border-t border-b border-white/5 bg-black/30 pointer-events-none select-none hidden lg:block">
              <div className="animate-infinite-scroll gap-6">
                {tickerItems.map((test, index) => (
                  <div
                    key={`${test.id}-ticker-${index}`}
                    className="glass-panel p-4 rounded-xl border border-white/5 flex items-center gap-4 w-[350px] shrink-0"
                  >
                    <div className="shrink-0 bg-[#D8A234]/10 p-2.5 rounded-full text-[#D8A234]">
                      <Quote className="w-4 h-4 rotate-180" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="font-display font-medium text-xs text-white uppercase tracking-wider block truncate max-w-[120px]">
                          {test.name}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-2.5 h-2.5 ${
                                i < test.rating
                                  ? "fill-[#D8A234] text-[#D8A234]"
                                  : "text-gray-600"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-400 text-[11px] font-sans italic truncate max-w-[240px]">
                        "{test.comment}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              {/* Fade gradient masks for edges */}
              <div className="absolute top-0 bottom-0 left-0 w-32 bg-gradient-to-r from-[#0d0d0d] to-transparent z-10" />
              <div className="absolute top-0 bottom-0 right-0 w-32 bg-gradient-to-l from-[#0d0d0d] to-transparent z-10" />
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500 font-sans text-sm">
            No diner reviews yet. Check back after dinner!
          </div>
        )}
      </div>
    </section>
  );
}
