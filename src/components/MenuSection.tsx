import { useState } from "react";
import { Plus, Minus, ShoppingCart, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Category, Product } from "../types.js";

interface MenuSectionProps {
  categories: Category[];
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function MenuSection({ categories, onAddToCart }: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  // Flatten all products across categories for the "All" view
  const allProducts = categories.reduce<Product[]>((acc, category) => {
    if (category.products) {
      // Inject category context if not present
      const prods = category.products.map((p) => ({
        ...p,
        category: { id: category.id, name: category.name, slug: category.slug },
      }));
      return [...acc, ...prods];
    }
    return acc;
  }, []);

  const displayedProducts =
    activeCategory === "all"
      ? allProducts
      : categories.find((c) => c.id === activeCategory)?.products || [];

  const handleQtyChange = (productId: string, delta: number) => {
    const current = quantities[productId] || 1;
    const next = Math.max(1, current + delta);
    setQuantities({ ...quantities, [productId]: next });
  };

  const handleAddToCartClick = (product: Product) => {
    const qty = quantities[product.id] || 1;
    onAddToCart(product, qty);
    // Reset quantity input state for this product
    setQuantities({ ...quantities, [product.id]: 1 });
  };

  return (
    <section id="menu" className="py-24 bg-[#0d0d0d] border-t border-white/5 relative">
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#D8A234]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center mb-16">
          <span className="text-[#D8A234] text-xs font-mono tracking-[0.3em] uppercase block mb-3">Our Legendary Menu</span>
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-white uppercase tracking-tight">
            FLAME-GRILLED <span className="text-[#D8A234] gold-text-glow font-extrabold italic">SELECTION</span>
          </h2>
          <div className="w-16 h-1 bg-[#D8A234] mx-auto mt-4 rounded-full" />
        </div>

        {/* Categories Tab Bar */}
        <div className="flex justify-start sm:justify-center overflow-x-auto pb-6 mb-12 scrollbar-none gap-2 px-2 mask-gradient">
          <button
            onClick={() => setActiveCategory("all")}
            className={`px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-all border whitespace-nowrap cursor-pointer ${
              activeCategory === "all"
                ? "bg-[#D8A234] border-[#D8A234] text-black shadow-lg shadow-[#D8A234]/20"
                : "border-white/10 text-gray-400 hover:text-white hover:border-white/30 bg-white/5"
            }`}
          >
            All Flavour
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-all border whitespace-nowrap cursor-pointer ${
                activeCategory === category.id
                  ? "bg-[#D8A234] border-[#D8A234] text-black shadow-lg shadow-[#D8A234]/20"
                  : "border-white/10 text-gray-400 hover:text-white hover:border-white/30 bg-white/5"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {displayedProducts.map((product) => {
              const qty = quantities[product.id] || 1;
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  key={product.id}
                  className={`glass-panel glass-panel-hover flex flex-col justify-between overflow-hidden rounded-2xl relative ${
                    !product.isAvailable ? "opacity-60" : ""
                  }`}
                >
                  {/* Product Ribbon Badges */}
                  <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                    {product.isFeatured && product.isAvailable && (
                      <span className="flex items-center gap-1 bg-[#D8A234] text-black text-[10px] font-bold uppercase px-3 py-1 rounded-full shadow-md shadow-black/30">
                        <Sparkles className="w-3 h-3 fill-black text-black" />
                        Umdeni Pick
                      </span>
                    )}
                    {!product.isAvailable && (
                      <span className="bg-red-600 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-full shadow-md shadow-black/30">
                        Sold Out
                      </span>
                    )}
                  </div>

                  {/* Food Image */}
                  <div className="h-56 overflow-hidden relative group">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                  </div>

                  {/* Info Panel */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <h3 className="font-display font-semibold text-lg text-white leading-tight uppercase">
                          {product.name}
                        </h3>
                        <span className="font-mono text-[#D8A234] font-bold text-lg whitespace-nowrap">
                          R {product.price.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-gray-400 text-xs font-sans leading-relaxed mb-6">
                        {product.description}
                      </p>
                    </div>

                    {/* Cart Trigger Section */}
                    {product.isAvailable ? (
                      <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/5">
                        {/* Selector */}
                        <div className="flex items-center bg-white/5 border border-white/10 rounded-xl px-2 py-1">
                          <button
                            onClick={() => handleQtyChange(product.id, -1)}
                            className="p-1 text-gray-400 hover:text-[#D8A234] transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono font-semibold text-sm px-3 w-8 text-center text-white">
                            {qty}
                          </span>
                          <button
                            onClick={() => handleQtyChange(product.id, 1)}
                            className="p-1 text-gray-400 hover:text-[#D8A234] transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Add button */}
                        <button
                          onClick={() => handleAddToCartClick(product)}
                          className="flex-1 flex items-center justify-center gap-2 bg-[#D8A234] hover:bg-[#c2912a] text-black font-sans font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl transition-colors cursor-pointer border border-[#D8A234]"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          Add to Cart
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 pt-4 border-t border-white/5 text-center">
                        <span className="text-gray-500 font-mono text-xs uppercase tracking-widest font-semibold block py-2.5 bg-white/5 rounded-xl border border-white/5">
                          Currently Unavailable
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {displayedProducts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-400 font-sans text-sm">No delicious items available in this category yet. Check back soon!</p>
          </div>
        )}
      </div>
    </section>
  );
}
