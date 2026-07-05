import { useState, useEffect } from "react";
import { ShoppingBag, Menu as MenuIcon, X, Lock, Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { WebsiteSettings } from "../types.js";

interface NavbarProps {
  settings: WebsiteSettings | null;
  cartCount: number;
  onCartClick: () => void;
  currentView: "public" | "admin";
  onViewChange: (view: "public" | "admin") => void;
}

export default function Navbar({
  settings,
  cartCount,
  onCartClick,
  currentView,
  onViewChange,
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Detect scroll to style navbar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "Menu", href: "#menu" },
    { name: "About", href: "#about" },
    { name: "Gallery", href: "#gallery" },
    { name: "Reviews", href: "#reviews" },
    { name: "Contact", href: "#contact" },
  ];

  const handleLinkClick = (href: string) => {
    setIsOpen(false);
    if (currentView === "admin") {
      onViewChange("public");
      // Give a tiny timeout for view transition before scrolling
      setTimeout(() => {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      const el = document.querySelector(href);
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav
      id="navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || currentView === "admin"
          ? "bg-[#090909]/90 backdrop-blur-md border-b border-white/5 py-4 shadow-lg shadow-black/40"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo Brand */}
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => {
              onViewChange("public");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            {settings?.logoUrl && (
              <img
                src={settings.logoUrl}
                alt="Jack's Grill Logo"
                referrerPolicy="no-referrer"
                className="w-10 h-10 object-cover rounded-full border border-white/20 bg-white p-0.5"
              />
            )}
            <div className="flex flex-col">
              <span className="font-display font-bold text-xl sm:text-2xl tracking-wide text-white flex items-center gap-1">
                JACK'S <span className="text-[#D8A234] gold-text-glow">GRILL</span>
              </span>
              <span className="text-[9px] font-sans text-gray-400 uppercase tracking-[0.2em] -mt-0.5 font-medium">
                {settings?.slogan || "Family, Umdeni!"}
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {currentView === "public" &&
              navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => handleLinkClick(link.href)}
                  className="font-sans font-medium text-sm text-gray-300 hover:text-[#D8A234] transition-colors relative group py-2"
                >
                  {link.name}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#D8A234] transition-all duration-300 group-hover:w-full" />
                </button>
              ))}

            {/* View Toggle (Public vs Admin) */}
            {currentView === "admin" && (
              <button
                onClick={() => {
                  onViewChange("public");
                  window.history.pushState({}, "", "/");
                }}
                className="flex items-center gap-2 font-sans text-xs font-semibold px-4 py-2 border border-white/10 hover:border-[#D8A234] rounded-full text-gray-300 hover:text-white transition-all bg-white/5"
              >
                <Globe className="w-3.5 h-3.5 text-[#D8A234]" />
                Main Website
              </button>
            )}

            {/* Shopping Cart Trigger */}
            {currentView === "public" && (
              <button
                onClick={onCartClick}
                className="relative p-2.5 rounded-full bg-[#D8A234]/10 border border-[#D8A234]/20 hover:border-[#D8A234] text-[#D8A234] hover:bg-[#D8A234] hover:text-black transition-all cursor-pointer shadow-md group"
              >
                <ShoppingBag className="w-5 h-5 transition-transform group-hover:scale-110" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#E05A16] text-[10px] font-bold text-white shadow shadow-black/50 animate-pulse">
                    {cartCount}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Mobile Menu Actions */}
          <div className="flex items-center gap-4 md:hidden">
            {currentView === "public" && (
              <button
                onClick={onCartClick}
                className="relative p-2 rounded-full bg-[#D8A234]/10 border border-[#D8A234]/20 text-[#D8A234] cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E05A16] text-[9px] font-bold text-white shadow shadow-black/50">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-gray-300 hover:text-white"
            >
              {isOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-[#090909]/95 backdrop-blur-lg border-b border-white/5 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-3">
              {currentView === "public" &&
                navLinks.map((link) => (
                  <button
                    key={link.name}
                    onClick={() => handleLinkClick(link.href)}
                    className="block w-full text-left py-2 px-3 text-base font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  >
                    {link.name}
                  </button>
                ))}

              {currentView === "admin" && (
                <div className="pt-4 border-t border-white/5 space-y-3">
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      onViewChange("public");
                      window.history.pushState({}, "", "/");
                    }}
                    className="flex items-center justify-center gap-2 w-full font-sans text-sm font-semibold px-4 py-2.5 border border-white/10 hover:border-[#D8A234] rounded-xl text-gray-300 hover:text-white transition-all bg-white/5"
                  >
                    <Globe className="w-4 h-4 text-[#D8A234]" />
                    Back to Main Website
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
