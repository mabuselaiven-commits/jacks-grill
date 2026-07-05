import { MapPin, Phone, MessageSquare, Clock, ShieldCheck, Mail } from "lucide-react";
import { motion } from "motion/react";
import { OpeningHours, WebsiteSettings } from "../types.js";

interface ContactSectionProps {
  settings: WebsiteSettings | null;
  openingHours: OpeningHours[];
}

export default function ContactSection({ settings, openingHours }: ContactSectionProps) {
  const address = settings?.address || "6 Staib Street, New Doornfontein, Johannesburg, South Africa";
  const phone = settings?.phone || "+27 11 123 4567";
  const whatsapp = settings?.whatsapp || "+27 71 123 4567";
  const email = settings?.email || "info@jacksgrill.co.za";
  const googleMapUrl = settings?.googleMapUrl || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3580.2031780517595!2d28.0583711!3d-26.1916327!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1e950e9df44b41a3%3A0x6b4fb43e7bb52362!2s6%20Staib%20St%2C%20Doornfontein%2C%20Johannesburg%2C%202094!5e0!3m2!1sen!2sza!4v1700000000000!5m2!1sen!2sza";

  const handleCall = () => {
    window.location.href = `tel:${phone.replace(/[^0-9+]/g, "")}`;
  };

  const handleWhatsApp = () => {
    const cleanPhone = whatsapp.replace(/[^0-9]/g, "");
    window.open(`https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent("Hello! I would like to make an inquiry about Jack's Grill.")}`, "_blank");
  };

  return (
    <section id="contact" className="py-24 bg-[#090909] border-t border-white/5 relative">
      <div className="absolute top-1/2 right-10 w-80 h-80 bg-[#E05A16]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-16">
          <span className="text-[#D8A234] text-xs font-mono tracking-[0.3em] uppercase block mb-3">Visit or Order</span>
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-white uppercase tracking-tight">
            FIND JACK'S <span className="text-[#D8A234] gold-text-glow font-extrabold italic">GRILL</span>
          </h2>
          <div className="w-16 h-1 bg-[#D8A234] mx-auto mt-4 rounded-full" />
        </div>

        {/* Contact Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          {/* Information column (7 cols on large) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              {/* Address card */}
              <div className="glass-panel p-6 rounded-2xl border border-white/5 flex gap-4">
                <div className="p-3 bg-[#D8A234]/10 rounded-xl text-[#D8A234] h-fit">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-semibold text-white uppercase text-xs tracking-wider mb-1">Our Location</h4>
                  <p className="text-gray-400 font-sans text-sm leading-relaxed">{address}</p>
                </div>
              </div>

              {/* Opening Hours card */}
              <div className="glass-panel p-6 rounded-2xl border border-white/5 flex gap-4">
                <div className="p-3 bg-[#D8A234]/10 rounded-xl text-[#D8A234] h-fit">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h4 className="font-display font-semibold text-white uppercase text-xs tracking-wider mb-2">Opening Hours</h4>
                  <div className="space-y-2">
                    {openingHours.map((hour) => (
                      <div key={hour.id} className="flex justify-between items-center text-sm">
                        <span className="text-gray-400 font-sans">{hour.dayRange}</span>
                        <span className={`font-mono text-xs ${hour.isClosed ? "text-red-500 font-bold uppercase" : "text-[#D8A234]"}`}>
                          {hour.isClosed ? "Closed" : hour.hours}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Direct Contacts card */}
              <div className="glass-panel p-6 rounded-2xl border border-white/5 flex gap-4">
                <div className="p-3 bg-[#D8A234]/10 rounded-xl text-[#D8A234] h-fit">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="space-y-2 flex-1">
                  <h4 className="font-display font-semibold text-white uppercase text-xs tracking-wider mb-1">Dine-In or Takeaway</h4>
                  <p className="text-gray-400 font-sans text-sm">Call or message us directly to place your collection orders or make general inquiries.</p>
                  
                  <div className="flex flex-col gap-2 pt-2 text-sm text-gray-300">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#D8A234]" />
                      <span className="font-mono">{phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#D8A234]" />
                      <span className="font-mono">{email}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Call Now Button Area */}
            <div className="flex flex-col sm:flex-row gap-4 w-full pt-4">
              <button
                onClick={handleCall}
                className="flex-1 flex items-center justify-center gap-2 bg-[#D8A234] hover:bg-[#c2912a] text-black font-sans font-bold text-sm uppercase tracking-wider py-4 rounded-xl transition-all cursor-pointer border border-[#D8A234] shadow-lg shadow-[#D8A234]/15"
              >
                <Phone className="w-4 h-4 text-black stroke-[2.5]" />
                Call Restaurant Now
              </button>

              <button
                onClick={handleWhatsApp}
                className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-[#D8A234]/5 border border-white/10 hover:border-[#D8A234]/40 text-white font-sans font-semibold text-sm uppercase tracking-wider py-4 rounded-xl transition-all cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#D8A234]" />
                WhatsApp Chat
              </button>
            </div>
          </div>

          {/* Map column (7 cols on large) */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden min-h-[400px] border border-white/10 shadow-2xl shadow-black relative group">
            <iframe
              src={googleMapUrl}
              className="w-full h-full border-0 filter invert-[90%] hue-rotate-[180deg] brightness-[85%] grayscale"
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Google Maps Location"
            />
            {/* Top-left map location tag */}
            <div className="absolute top-4 left-4 p-4 rounded-xl glass-panel border border-white/10 pointer-events-none select-none max-w-xs shadow-lg shadow-black/50">
              <span className="font-display font-semibold text-xs tracking-wider text-white uppercase block mb-1">JACK'S GRILL</span>
              <p className="text-[10px] text-gray-400 font-sans leading-relaxed">6 Staib Street, Doornfontein, Johannesburg</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
