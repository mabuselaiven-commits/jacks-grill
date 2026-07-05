import { Facebook, Instagram, Twitter, Phone, MessageSquare, MapPin, Mail } from "lucide-react";
import { WebsiteSettings } from "../types.js";

interface FooterProps {
  settings: WebsiteSettings | null;
}

export default function Footer({ settings }: FooterProps) {
  const address = settings?.address || "6 Staib Street, New Doornfontein, Johannesburg, South Africa";
  const phone = settings?.phone || "+27 11 123 4567";
  const whatsapp = settings?.whatsapp || "+27 71 123 4567";
  const email = settings?.email || "info@jacksgrill.co.za";
  const restaurantName = settings?.restaurantName || "Jack's Grill";
  const slogan = settings?.slogan || "Family, Umdeni!";

  const quickLinks = [
    { name: "Home", href: "#home" },
    { name: "Our Menu", href: "#menu" },
    { name: "About Us", href: "#about" },
    { name: "Gallery", href: "#gallery" },
    { name: "Reviews", href: "#reviews" },
    { name: "Contact", href: "#contact" },
  ];

  const handleScroll = (href: string) => {
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSocialClick = (url?: string | null) => {
    if (url) {
      window.open(url, "_blank");
    }
  };

  return (
    <footer className="bg-[#090909] border-t border-white/5 py-16 text-gray-400 font-sans text-sm relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-12">
          {/* Brand Info Column */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              {settings?.logoUrl && (
                <img
                  src={settings.logoUrl}
                  alt="Jack's Grill Logo"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 object-cover rounded-full border border-white/20 bg-white p-0.5"
                />
              )}
              <div className="flex flex-col">
                <span className="font-display font-bold text-2xl tracking-wide text-white">
                  JACK'S <span className="text-[#D8A234] font-extrabold italic">GRILL</span>
                </span>
                <span className="text-[10px] text-gray-400 uppercase tracking-[0.2em] font-medium -mt-1">
                  {slogan}
                </span>
              </div>
            </div>
            <p className="text-gray-400 font-light leading-relaxed text-xs">
              Savor the legendary taste of South African wood-fired and open-flame grills, shared with the ones you love. Umdeni first, always!
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => handleSocialClick(settings?.facebookUrl || "https://facebook.com")}
                className="p-2 rounded-full border border-white/5 hover:border-[#D8A234]/40 text-gray-400 hover:text-[#D8A234] transition-colors cursor-pointer bg-white/5"
              >
                <Facebook className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleSocialClick(settings?.instagramUrl || "https://instagram.com")}
                className="p-2 rounded-full border border-white/5 hover:border-[#D8A234]/40 text-gray-400 hover:text-[#D8A234] transition-colors cursor-pointer bg-white/5"
              >
                <Instagram className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleSocialClick(settings?.twitterUrl || "https://twitter.com")}
                className="p-2 rounded-full border border-white/5 hover:border-[#D8A234]/40 text-gray-400 hover:text-[#D8A234] transition-colors cursor-pointer bg-white/5"
              >
                <Twitter className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="font-display font-bold text-white text-xs tracking-widest uppercase">Quick Navigation</h4>
            <ul className="space-y-2.5 text-xs font-light">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <button
                    onClick={() => handleScroll(link.href)}
                    className="hover:text-[#D8A234] transition-colors cursor-pointer"
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details Column */}
          <div className="md:col-span-5 space-y-4">
            <h4 className="font-display font-bold text-white text-xs tracking-widest uppercase">Get in touch</h4>
            <ul className="space-y-3.5 text-xs font-light">
              <li className="flex gap-2.5 items-start">
                <MapPin className="w-4 h-4 text-[#D8A234] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="flex gap-2.5 items-center">
                <Phone className="w-4 h-4 text-[#D8A234] shrink-0" />
                <span className="font-mono">{phone}</span>
              </li>
              <li className="flex gap-2.5 items-center">
                <MessageSquare className="w-4 h-4 text-[#D8A234] shrink-0" />
                <span className="font-mono">{whatsapp}</span>
              </li>
              <li className="flex gap-2.5 items-center">
                <Mail className="w-4 h-4 text-[#D8A234] shrink-0" />
                <span className="font-mono">{email}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider & Copyright */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <span>&copy; {new Date().getFullYear()} Jack's Grill. All Rights Reserved.</span>
          <span className="font-mono text-[10px] uppercase tracking-widest">Family, Umdeni!</span>
        </div>
      </div>
    </footer>
  );
}
