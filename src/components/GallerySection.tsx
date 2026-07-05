import { useState } from "react";
import { X, ZoomIn } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GalleryItem } from "../types.js";

interface GallerySectionProps {
  gallery: GalleryItem[];
}

export default function GallerySection({ gallery }: GallerySectionProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <section id="gallery" className="py-24 bg-[#090909] border-t border-white/5 relative">
      <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-[#E05A16]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-16">
          <span className="text-[#D8A234] text-xs font-mono tracking-[0.3em] uppercase block mb-3">Our Atmosphere & Dishes</span>
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-white uppercase tracking-tight">
            THE GRILL <span className="text-[#D8A234] gold-text-glow font-extrabold italic">GALLERY</span>
          </h2>
          <div className="w-16 h-1 bg-[#D8A234] mx-auto mt-4 rounded-full" />
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {gallery.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedImage(item.imageUrl)}
              className="glass-panel overflow-hidden rounded-2xl group cursor-pointer relative h-72 border border-white/5 shadow-lg shadow-black/20"
            >
              {/* Image */}
              <img
                src={item.imageUrl}
                alt={item.caption || "Jack's Grill dish"}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Overlay with details */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-display font-semibold text-white uppercase text-sm tracking-wider">
                      {item.caption || "Flame-Grilled Perfection"}
                    </h4>
                    <span className="text-gray-400 text-[10px] font-sans uppercase tracking-[0.2em] block mt-1">
                      Jack's Grill
                    </span>
                  </div>
                  <div className="p-2 bg-[#D8A234] rounded-full text-black">
                    <ZoomIn className="w-4 h-4 stroke-[2.5]" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {gallery.length === 0 && (
          <div className="text-center py-12 text-gray-500 font-sans text-sm">
            No gallery images found. Head to the Admin Portal to upload some beautiful grill photos!
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.9 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedImage(null)}
              className="fixed inset-0 bg-black cursor-pointer"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative max-w-5xl max-h-[85vh] z-10 rounded-2xl overflow-hidden border border-white/10"
            >
              {/* Close bar */}
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 hover:bg-black text-white hover:text-[#D8A234] border border-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <img
                src={selectedImage}
                alt="Enlarged gallery view"
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[85vh] object-contain bg-black/40"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
