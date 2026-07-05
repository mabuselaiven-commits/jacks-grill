import { useState, useEffect } from "react";
import { api } from "./lib/api.js";
import {
  Product,
  Category,
  Special,
  GalleryItem,
  Testimonial,
  WebsiteSettings,
  OpeningHours,
  HeroConfig,
  CartItem
} from "./types.js";

// Components
import Navbar from "./components/Navbar.js";
import Hero from "./components/Hero.js";
import SpecialsPopup from "./components/SpecialsPopup.js";
import AboutSection from "./components/AboutSection.js";
import MenuSection from "./components/MenuSection.js";
import GallerySection from "./components/GallerySection.js";
import Reviews from "./components/Reviews.js";
import ContactSection from "./components/ContactSection.js";
import Footer from "./components/Footer.js";
import Cart from "./components/Cart.js";
import AdminDashboard from "./components/AdminDashboard.js";

import { RefreshCw } from "lucide-react";

export default function App() {
  const [view, setView] = useState<"public" | "admin">(() => {
    if (typeof window !== "undefined" && window.location.pathname === "/admin") {
      return "admin";
    }
    return "public";
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname === "/admin") {
        setView("admin");
      } else {
        setView("public");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Core Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [specials, setSpecials] = useState<Special[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [openingHours, setOpeningHours] = useState<OpeningHours[]>([]);
  const [hero, setHero] = useState<HeroConfig | null>(null);

  // Cart States
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Fetch Public Data
  const loadData = async () => {
    try {
      const prods = await api.getProducts();
      setProducts(prods);

      const cats = await api.getCategories();
      setCategories(cats);

      const specs = await api.getSpecials();
      setSpecials(specs);

      const gal = await api.getGallery();
      setGallery(gal);

      const tests = await api.getTestimonials();
      setTestimonials(tests);

      const heroConfig = await api.getHero();
      setHero(heroConfig);

      const { settings: setts, openingHours: hours } = await api.getSettings();
      setSettings(setts);
      setOpeningHours(hours);
    } catch (err) {
      console.error("Error loading public data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    // Sync cart from local storage
    const storedCart = localStorage.getItem("jacks_cart");
    if (storedCart) {
      try {
        setCartItems(JSON.parse(storedCart));
      } catch (e) {
        localStorage.removeItem("jacks_cart");
      }
    }
  }, []);

  // Save cart to local storage
  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem("jacks_cart", JSON.stringify(items));
  };

  // Cart actions
  const handleAddToCart = (product: any, quantity: number = 1) => {
    const existingIndex = cartItems.findIndex((item) => item.product.id === product.id);
    if (existingIndex > -1) {
      const updated = [...cartItems];
      updated[existingIndex].quantity += quantity;
      saveCart(updated);
    } else {
      saveCart([...cartItems, { product, quantity }]);
    }
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    const updated = cartItems.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    saveCart(updated);
  };

  const handleRemoveFromCart = (productId: string) => {
    const updated = cartItems.filter((item) => item.product.id !== productId);
    saveCart(updated);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0d0d0d] flex flex-col items-center justify-center p-4">
        {/* Golden animated spinner */}
        <RefreshCw className="w-10 h-10 text-[#D8A234] animate-spin mb-4" />
        <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#D8A234] gold-text-glow">
          Igniting the Grills...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white selection:bg-[#D8A234] selection:text-black">
      {/* Shared Navigation Bar */}
      <Navbar
        settings={settings}
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        onCartClick={() => setIsCartOpen(true)}
        currentView={view}
        onViewChange={(newView) => setView(newView)}
      />

      {/* Dynamic View Swapping */}
      {view === "public" ? (
        <>
          {/* Dynamic Specials POPUP Trigger */}
          <SpecialsPopup specials={specials} onAddToCart={handleAddToCart} />

          {/* Home Section */}
          <Hero hero={hero} settings={settings} />

          {/* About Section */}
          <AboutSection />

          {/* Menu Interactive Grid */}
          <MenuSection
            categories={categories}
            onAddToCart={handleAddToCart}
          />

          {/* Atmosphere Grid */}
          <GallerySection gallery={gallery} />

          {/* Moving Testimonials */}
          <Reviews testimonials={testimonials} />

          {/* Local Information Embed */}
          <ContactSection settings={settings} openingHours={openingHours} />

          {/* Bottom Footer */}
          <Footer settings={settings} />

          {/* Slide-out Shopping Drawer */}
          <Cart
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            onUpdateQuantity={handleUpdateCartQty}
            onRemoveItem={handleRemoveFromCart}
            settings={settings}
          />
        </>
      ) : (
        /* Protected Administrative Console Dashboard */
        <AdminDashboard onSettingsUpdated={loadData} />
      )}
    </div>
  );
}
