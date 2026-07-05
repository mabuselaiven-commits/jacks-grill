import { Flame, Heart, Sparkles, Clock } from "lucide-react";
import { motion } from "motion/react";

export default function AboutSection() {
  const values = [
    {
      icon: <Flame className="w-6 h-6 text-[#D8A234]" />,
      title: "FLAME-GRILLED MASTERY",
      desc: "No hot plates here. Everything is basted in secret marinades and flame-cooked to capture that authentic smoky charcoal crunch.",
    },
    {
      icon: <Heart className="w-6 h-6 text-[#D8A234]" />,
      title: "FAMILY, UMDENI!",
      desc: "To us, food is about gathering. We serve hearty, generous, family-sized platters designed to feed your entire home with love.",
    },
    {
      icon: <Sparkles className="w-6 h-6 text-[#D8A234]" />,
      title: "100% FRESH INGREDIENTS",
      desc: "Our triple-cooked rustic hand-cut chips are sliced daily from local potatoes, and our poultry and meats are sourced premium from local farms.",
    },
  ];

  return (
    <section id="about" className="py-24 bg-[#090909] border-t border-white/5 relative">
      <div className="absolute top-1/2 left-10 w-72 h-72 bg-[#D8A234]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Text Column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div>
              <span className="text-[#D8A234] text-xs font-mono tracking-[0.3em] uppercase block mb-3">Our Core Story</span>
              <h2 className="font-display font-bold text-3xl sm:text-5xl text-white uppercase tracking-tight">
                BURNING WITH <span className="text-[#D8A234] gold-text-glow font-extrabold italic">PASSION</span> SINCE DAY ONE
              </h2>
              <div className="w-16 h-1 bg-[#D8A234] mt-4 rounded-full" />
            </div>

            <p className="text-gray-300 font-sans font-light leading-relaxed text-sm sm:text-base">
              At Jack's Grill, we believe that food is more than just sustenance—it is a celebration of family. Born in the vibrant heart of Johannesburg, our kitchen is built around the open flame, traditional South African grill recipes, and the Zulu spirit of <strong className="text-[#D8A234]">Umdeni</strong>.
            </p>

            <p className="text-gray-400 font-sans font-light leading-relaxed text-sm sm:text-base">
              Every rack of beef ribs, flame-grilled quarter chicken, and gourmet burger is crafted with rigorous standards. We prepare our signature marinades from scratch and double-fry our hand-cut rustic chips daily to guarantee an unmatched outer crisp and inner fluffiness.
            </p>

            {/* Core Pillars */}
            <div className="space-y-6 pt-4">
              {values.map((v, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl border border-white/5 bg-white/5 hover:border-[#D8A234]/20 transition-all">
                  <div className="shrink-0 p-3 bg-[#D8A234]/10 rounded-xl h-fit">
                    {v.icon}
                  </div>
                  <div>
                    <h4 className="font-display font-semibold text-white uppercase text-sm tracking-wide mb-1">
                      {v.title}
                    </h4>
                    <p className="text-gray-400 text-xs font-sans leading-relaxed">
                      {v.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Graphic/Image Column */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative lg:h-[600px] rounded-3xl overflow-hidden shadow-2xl shadow-black/80 group border border-white/10"
          >
            <img
              src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=800"
              alt="Sizzling skewers on flame-grill"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Soft inner glow gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
            
            {/* Visual overlay stats panel */}
            <div className="absolute bottom-8 left-8 right-8 p-6 rounded-2xl glass-panel border border-white/10 flex items-center justify-between gap-6">
              <div className="text-center flex-1">
                <span className="font-mono text-3xl font-extrabold text-[#D8A234] gold-text-glow">100%</span>
                <span className="text-[10px] text-gray-400 block uppercase tracking-widest mt-1">Open Flames</span>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="text-center flex-1">
                <span className="font-mono text-3xl font-extrabold text-[#D8A234] gold-text-glow">Fresh</span>
                <span className="text-[10px] text-gray-400 block uppercase tracking-widest mt-1">Hand-Cut Chips</span>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="text-center flex-1">
                <span className="font-mono text-3xl font-extrabold text-[#D8A234] gold-text-glow">Umdeni</span>
                <span className="text-[10px] text-gray-400 block uppercase tracking-widest mt-1">With Love</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
