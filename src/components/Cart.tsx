import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CartItem, WebsiteSettings } from "../types.js";

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  settings: WebsiteSettings | null;
}

export default function Cart({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  settings,
}: CartProps) {
  const whatsappNumber = settings?.whatsapp || "+27711234567";
  const restaurantName = settings?.restaurantName || "Jack's Grill";

  // Calculate order totals
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  // Generate WhatsApp text message URL
  const generateWhatsAppUrl = () => {
    let orderText = `🔥 *${restaurantName.toUpperCase()} - NEW ORDER* 🔥\n`;
    orderText += `_Family, Umdeni!_\n`;
    orderText += `----------------------------------\n\n`;
    orderText += `🛒 *ORDER DETAILS:*\n`;

    cartItems.forEach((item, index) => {
      const itemTotal = item.product.price * item.quantity;
      orderText += `${index + 1}. *${item.quantity}x* ${item.product.name} _(R${item.product.price.toFixed(2)} ea)_\n`;
      orderText += `   👉 *Subtotal:* R${itemTotal.toFixed(2)}\n\n`;
    });

    orderText += `----------------------------------\n`;
    orderText += `💵 *TOTAL PAYABLE:* *R${subtotal.toFixed(2)}*\n`;
    orderText += `----------------------------------\n\n`;
    orderText += `📍 *Restaurant Location:* 6 Staib Street, Doornfontein, JHB\n`;
    orderText += `📱 *Customer phone:* [Please complete]\n\n`;
    orderText += `Please confirm my order, thank you! 🔥🍔`;

    // Format WhatsApp number (remove leading +, spaces, etc.)
    const cleanPhone = whatsappNumber.replace(/[^0-9]/g, "");

    return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(orderText)}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Dark Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black cursor-pointer"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35, ease: "easeInOut" }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full sm:max-w-md bg-[#090909] border-l border-white/5 flex flex-col justify-between shadow-2xl shadow-black"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <ShoppingBag className="w-5 h-5 text-[#D8A234]" />
                <h2 className="font-display font-semibold text-lg uppercase tracking-wider">
                  Your Cart ({cartItems.length})
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-full border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="p-4 rounded-full bg-white/5 border border-white/5 text-gray-500 mb-4">
                    <ShoppingBag className="w-12 h-12" />
                  </div>
                  <h3 className="font-display font-medium text-white mb-2 uppercase">Your Cart is Empty</h3>
                  <p className="text-gray-400 text-xs max-w-xs leading-relaxed">
                    Browse our flame-grilled selection and add your favorite meals to your cart.
                  </p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex gap-4 p-4 rounded-xl border border-white/5 bg-white/5"
                  >
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-white/5">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Meta info & controls */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between items-start gap-1">
                        <span className="font-sans font-medium text-white text-sm uppercase leading-tight">
                          {item.product.name}
                        </span>
                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        {/* Adjust qty */}
                        <div className="flex items-center bg-white/5 border border-white/5 rounded-lg px-1.5 py-0.5">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            className="p-1 text-gray-400 hover:text-[#D8A234] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono font-semibold text-xs px-2 w-6 text-center text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="p-1 text-gray-400 hover:text-[#D8A234] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Price item */}
                        <span className="font-mono text-xs text-[#D8A234] font-semibold">
                          R {(item.product.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer Total Panel */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-white/5 bg-black/50 space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>Subtotal</span>
                    <span className="font-mono">R {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>Delivery Fee</span>
                    <span className="font-mono text-green-500 text-xs font-semibold uppercase">Calculated on Chat</span>
                  </div>
                  <div className="flex justify-between border-t border-white/5 pt-4 text-white font-semibold">
                    <span className="font-display uppercase text-sm tracking-wider">Total Est.</span>
                    <span className="font-mono text-lg text-[#D8A234]">R {subtotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* WhatsApp checkout URL */}
                <a
                  href={generateWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-[#D8A234] hover:bg-[#c2912a] text-black font-sans font-bold text-sm uppercase tracking-wider py-4 rounded-xl transition-colors cursor-pointer border border-[#D8A234] shadow-lg shadow-[#D8A234]/15"
                >
                  Send WhatsApp Order
                  <ArrowRight className="w-4 h-4" />
                </a>
                <p className="text-center text-[10px] text-gray-500 font-mono">
                  Your order will be formatted and opened in WhatsApp.
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
