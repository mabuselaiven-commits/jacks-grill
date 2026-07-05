import React, { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Utensils,
  Tags,
  Sparkles,
  Image as ImageIcon,
  Sliders,
  MessageSquare,
  Settings,
  User,
  LogOut,
  Plus,
  Edit2,
  Trash2,
  Upload,
  CheckCircle,
  AlertCircle,
  X,
  Eye,
  Check,
  RefreshCw,
  Clock
} from "lucide-react";
import { api } from "../lib/api.js";
import {
  Product,
  Category,
  Special,
  GalleryItem,
  Testimonial,
  WebsiteSettings,
  OpeningHours,
  HeroConfig
} from "../types.js";

interface AdminDashboardProps {
  onSettingsUpdated: () => void;
}

export default function AdminDashboard({ onSettingsUpdated }: AdminDashboardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("overview");

  // Login Form States
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");

  // Notification states
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [specials, setSpecials] = useState<Special[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [hours, setHours] = useState<OpeningHours[]>([]);
  const [hero, setHero] = useState<HeroConfig | null>(null);

  // Edit / Modal States
  const [isEditingProduct, setIsEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    categoryId: "",
    isAvailable: true,
    isFeatured: false,
    sortOrder: 0,
  });

  const [categoryFormName, setCategoryFormName] = useState("");
  const [isEditingCategory, setIsEditingCategory] = useState<Category | null>(null);

  const [isEditingSpecial, setIsEditingSpecial] = useState<Special | null>(null);
  const [specialForm, setSpecialForm] = useState({
    title: "",
    description: "",
    image: "",
    price: "",
    startDate: "",
    endDate: "",
    displayDelay: 3,
    displayDuration: 15,
    isActive: true,
  });

  const [galleryCaption, setGalleryCaption] = useState("");
  const [galleryImage, setGalleryImage] = useState("");

  const [testimonialForm, setTestimonialForm] = useState({
    name: "",
    rating: 5,
    comment: "",
  });
  const [isEditingTestimonial, setIsEditingTestimonial] = useState<Testimonial | null>(null);

  const [heroForm, setHeroForm] = useState({
    title: "",
    subtitle: "",
    bgImage: "",
    btnText: "Explore Our Menu",
  });

  const [settingsForm, setSettingsForm] = useState({
    restaurantName: "Jack's Grill",
    slogan: "Family, Umdeni!",
    logoUrl: "",
    address: "",
    phone: "",
    whatsapp: "",
    email: "",
    facebookUrl: "",
    instagramUrl: "",
    twitterUrl: "",
    googleMapUrl: "",
  });

  const [hoursForm, setHoursForm] = useState({
    dayRange: "",
    hours: "",
    isClosed: false,
  });
  const [isEditingHour, setIsEditingHour] = useState<OpeningHours | null>(null);

  const [accountForm, setAccountForm] = useState({
    username: "",
    email: "",
    phone: "",
    currentPassword: "",
    newPassword: "",
  });

  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    type: "product" | "category" | "special" | "gallery" | "testimonial" | "hour";
    id: string;
    title: string;
  } | null>(null);

  // Check auth on load
  useEffect(() => {
    const savedToken = localStorage.getItem("jacks_admin_token");
    if (savedToken) {
      setToken(savedToken);
      setIsAuthenticated(true);
      loadAllAdminData();
    }
  }, []);

  const triggerNotification = (type: "success" | "error", msg: string) => {
    if (type === "success") {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(""), 4000);
    } else {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(""), 4000);
    }
  };

  const loadAllAdminData = async () => {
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
      setHeroForm({
        title: heroConfig.title,
        subtitle: heroConfig.subtitle,
        bgImage: heroConfig.bgImage,
        btnText: heroConfig.btnText,
      });

      const { settings: setts, openingHours: opHrs } = await api.getSettings();
      setSettings(setts);
      setHours(opHrs);
      setSettingsForm({
        restaurantName: setts.restaurantName,
        slogan: setts.slogan,
        logoUrl: setts.logoUrl || "",
        address: setts.address,
        phone: setts.phone,
        whatsapp: setts.whatsapp,
        email: setts.email,
        facebookUrl: setts.facebookUrl || "",
        instagramUrl: setts.instagramUrl || "",
        twitterUrl: setts.twitterUrl || "",
        googleMapUrl: setts.googleMapUrl,
      });

      // Get profile
      const prof = await api.getMe();
      setAccountForm({
        username: prof.username,
        email: prof.email,
        phone: prof.phone || "",
        currentPassword: "",
        newPassword: "",
      });
    } catch (err: any) {
      console.error("Failed to load admin data", err);
    }
  };

  // Auth Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      const data = await api.login(loginUser, loginPass);
      localStorage.setItem("jacks_admin_token", data.token);
      setToken(data.token);
      setIsAuthenticated(true);
      loadAllAdminData();
    } catch (err: any) {
      setLoginError(err.message || "Invalid credentials. Please try again.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("jacks_admin_token");
    setToken(null);
    setIsAuthenticated(false);
    setActiveTab("overview");
  };

  // Image Upload helpers
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const imageUrl = await api.uploadImage(file);
      callback(imageUrl);
      triggerNotification("success", "Image uploaded successfully!");
    } catch (err: any) {
      triggerNotification("error", err.message || "Failed to upload image");
    }
  };

  // --- CRUD ACTION HANDLERS ---

  // Products CRUD
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const priceVal = parseFloat(productForm.price);
      if (isNaN(priceVal)) {
        triggerNotification("error", "Price must be a valid number");
        return;
      }

      if (!productForm.categoryId) {
        triggerNotification("error", "Please select a category");
        return;
      }

      if (!productForm.image) {
        triggerNotification("error", "Product image is required");
        return;
      }

      if (isEditingProduct) {
        await api.updateProduct(isEditingProduct.id, {
          ...productForm,
          price: priceVal,
        });
        triggerNotification("success", "Product updated successfully!");
      } else {
        await api.createProduct({
          ...productForm,
          price: priceVal,
        });
        triggerNotification("success", "Product created successfully!");
      }

      setIsEditingProduct(null);
      setProductForm({
        name: "",
        description: "",
        price: "",
        image: "",
        categoryId: categories[0]?.id || "",
        isAvailable: true,
        isFeatured: false,
        sortOrder: 0,
      });
      loadAllAdminData();
      if (onSettingsUpdated) {
        onSettingsUpdated();
      }
    } catch (err: any) {
      triggerNotification("error", err.message || "Action failed");
    }
  };

  const startEditProduct = (prod: Product) => {
    setIsEditingProduct(prod);
    setProductForm({
      name: prod.name,
      description: prod.description,
      price: prod.price.toString(),
      image: prod.image,
      categoryId: prod.categoryId,
      isAvailable: prod.isAvailable,
      isFeatured: prod.isFeatured,
      sortOrder: prod.sortOrder,
    });
  };

  const handleDeleteProduct = (id: string) => {
    const product = products.find(p => p.id === id);
    if (!product) return;
    setDeleteConfirmation({
      isOpen: true,
      type: "product",
      id,
      title: product.name,
    });
  };

  // Categories CRUD
  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryFormName.trim()) return;

    try {
      if (isEditingCategory) {
        await api.updateCategory(isEditingCategory.id, categoryFormName);
        triggerNotification("success", "Category updated successfully!");
      } else {
        await api.createCategory(categoryFormName);
        triggerNotification("success", "Category created successfully!");
      }
      setCategoryFormName("");
      setIsEditingCategory(null);
      loadAllAdminData();
      if (onSettingsUpdated) {
        onSettingsUpdated();
      }
    } catch (err: any) {
      triggerNotification("error", err.message || "Failed to save category");
    }
  };

  const startEditCategory = (cat: Category) => {
    setIsEditingCategory(cat);
    setCategoryFormName(cat.name);
  };

  const handleDeleteCategory = (id: string) => {
    const cat = categories.find(c => c.id === id);
    if (!cat) return;
    setDeleteConfirmation({
      isOpen: true,
      type: "category",
      id,
      title: cat.name,
    });
  };

  // Specials CRUD
  const handleSpecialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!specialForm.title || !specialForm.description || !specialForm.image) {
        triggerNotification("error", "Title, description, and image are required");
        return;
      }

      const formattedData = {
        ...specialForm,
        price: specialForm.price ? parseFloat(specialForm.price) : null,
        startDate: specialForm.startDate ? new Date(specialForm.startDate).toISOString() : null,
        endDate: specialForm.endDate ? new Date(specialForm.endDate).toISOString() : null,
      };

      if (isEditingSpecial) {
        await api.updateSpecial(isEditingSpecial.id, formattedData);
        triggerNotification("success", "Special offer updated!");
      } else {
        await api.createSpecial(formattedData);
        triggerNotification("success", "Special offer created!");
      }

      setIsEditingSpecial(null);
      setSpecialForm({
        title: "",
        description: "",
        image: "",
        price: "",
        startDate: "",
        endDate: "",
        displayDelay: 3,
        displayDuration: 15,
        isActive: true,
      });
      loadAllAdminData();
      if (onSettingsUpdated) {
        onSettingsUpdated();
      }
    } catch (err: any) {
      triggerNotification("error", err.message || "Failed to save special");
    }
  };

  const startEditSpecial = (spec: Special) => {
    setIsEditingSpecial(spec);
    setSpecialForm({
      title: spec.title,
      description: spec.description,
      image: spec.image,
      price: spec.price ? spec.price.toString() : "",
      startDate: spec.startDate ? new Date(spec.startDate).toISOString().slice(0, 16) : "",
      endDate: spec.endDate ? new Date(spec.endDate).toISOString().slice(0, 16) : "",
      displayDelay: spec.displayDelay,
      displayDuration: spec.displayDuration,
      isActive: spec.isActive,
    });
  };

  const handleDeleteSpecial = (id: string) => {
    const spec = specials.find(s => s.id === id);
    if (!spec) return;
    setDeleteConfirmation({
      isOpen: true,
      type: "special",
      id,
      title: spec.title,
    });
  };

  // Gallery CRUD
  const handleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryImage) {
      triggerNotification("error", "Please upload or provide an image URL first");
      return;
    }

    try {
      await api.createGalleryItem(galleryImage, galleryCaption);
      triggerNotification("success", "Gallery image saved!");
      setGalleryCaption("");
      setGalleryImage("");
      loadAllAdminData();
      if (onSettingsUpdated) {
        onSettingsUpdated();
      }
    } catch (err: any) {
      triggerNotification("error", err.message || "Failed to save gallery item");
    }
  };

  const handleDeleteGallery = (id: string) => {
    const item = gallery.find(g => g.id === id);
    if (!item) return;
    setDeleteConfirmation({
      isOpen: true,
      type: "gallery",
      id,
      title: item.caption || "Untitled Gallery Image",
    });
  };

  // Testimonials CRUD
  const handleTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimonialForm.name || !testimonialForm.comment) {
      triggerNotification("error", "Name and comment are required");
      return;
    }

    try {
      if (isEditingTestimonial) {
        await api.updateTestimonial(isEditingTestimonial.id, testimonialForm);
        triggerNotification("success", "Review updated!");
      } else {
        await api.createTestimonial(testimonialForm);
        triggerNotification("success", "Review created successfully!");
      }
      setIsEditingTestimonial(null);
      setTestimonialForm({ name: "", rating: 5, comment: "" });
      loadAllAdminData();
      if (onSettingsUpdated) {
        onSettingsUpdated();
      }
    } catch (err: any) {
      triggerNotification("error", err.message || "Failed to save review");
    }
  };

  const startEditTestimonial = (test: Testimonial) => {
    setIsEditingTestimonial(test);
    setTestimonialForm({
      name: test.name,
      rating: test.rating,
      comment: test.comment,
    });
  };

  const handleDeleteTestimonial = (id: string) => {
    const test = testimonials.find(t => t.id === id);
    if (!test) return;
    setDeleteConfirmation({
      isOpen: true,
      type: "testimonial",
      id,
      title: test.name,
    });
  };

  // Hero update
  const handleHeroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateHero(heroForm);
      triggerNotification("success", "Hero settings updated!");
      loadAllAdminData();
      if (onSettingsUpdated) {
        onSettingsUpdated();
      }
    } catch (err: any) {
      triggerNotification("error", err.message || "Failed to update hero settings");
    }
  };

  // Settings update
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateSettings(settingsForm);
      triggerNotification("success", "Website settings updated successfully!");
      onSettingsUpdated();
      loadAllAdminData();
    } catch (err: any) {
      triggerNotification("error", err.message || "Failed to update settings");
    }
  };

  // Hours CRUD
  const handleHoursSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hoursForm.dayRange || (!hoursForm.hours && !hoursForm.isClosed)) {
      triggerNotification("error", "Please complete day range and times");
      return;
    }

    try {
      if (isEditingHour) {
        await api.updateOpeningHour(isEditingHour.id, hoursForm.dayRange, hoursForm.hours, hoursForm.isClosed);
        triggerNotification("success", "Opening hours updated!");
      } else {
        await api.createOpeningHour(hoursForm.dayRange, hoursForm.hours, hoursForm.isClosed);
        triggerNotification("success", "Opening hours created!");
      }
      setIsEditingHour(null);
      setHoursForm({ dayRange: "", hours: "", isClosed: false });
      loadAllAdminData();
      if (onSettingsUpdated) {
        onSettingsUpdated();
      }
    } catch (err: any) {
      triggerNotification("error", err.message || "Failed to save hours");
    }
  };

  const startEditHour = (hour: OpeningHours) => {
    setIsEditingHour(hour);
    setHoursForm({
      dayRange: hour.dayRange,
      hours: hour.hours,
      isClosed: hour.isClosed,
    });
  };

  const handleDeleteHour = (id: string) => {
    const hour = hours.find(h => h.id === id);
    if (!hour) return;
    setDeleteConfirmation({
      isOpen: true,
      type: "hour",
      id,
      title: hour.dayRange,
    });
  };

  const confirmDeleteAction = async () => {
    if (!deleteConfirmation) return;
    const { type, id } = deleteConfirmation;
    try {
      if (type === "product") {
        await api.deleteProduct(id);
        triggerNotification("success", "Product deleted successfully!");
      } else if (type === "category") {
        await api.deleteCategory(id);
        triggerNotification("success", "Category deleted successfully!");
      } else if (type === "special") {
        await api.deleteSpecial(id);
        triggerNotification("success", "Promotion/Special deleted successfully!");
      } else if (type === "gallery") {
        await api.deleteGalleryItem(id);
        triggerNotification("success", "Gallery image deleted successfully!");
      } else if (type === "testimonial") {
        await api.deleteTestimonial(id);
        triggerNotification("success", "Review deleted successfully!");
      } else if (type === "hour") {
        await api.deleteOpeningHour(id);
        triggerNotification("success", "Hours block deleted successfully!");
      }
      setDeleteConfirmation(null);
      await loadAllAdminData();
      if (onSettingsUpdated) {
        onSettingsUpdated();
      }
    } catch (err: any) {
      triggerNotification("error", err.message || `Failed to delete ${type}`);
    }
  };

  // Account settings update
  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (accountForm.newPassword && !accountForm.currentPassword) {
      triggerNotification("error", "Please enter current password to set a new password");
      return;
    }

    try {
      await api.updateProfile(accountForm);
      triggerNotification("success", "Account profile updated successfully!");
      setAccountForm({ ...accountForm, currentPassword: "", newPassword: "" });
      loadAllAdminData();
    } catch (err: any) {
      triggerNotification("error", err.message || "Failed to update account");
    }
  };

  // ==========================================
  // UN-AUTHENTICATED LOGIN SCREEN
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center p-4">
        {/* Background blobs */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#D8A234]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#E05A16]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md glass-panel p-8 sm:p-10 rounded-3xl border border-white/5 shadow-2xl relative z-10">
          <div className="text-center mb-8">
            <span className="font-display font-bold text-2xl tracking-wide text-white uppercase block">
              JACK'S <span className="text-[#D8A234]">GRILL</span>
            </span>
            <span className="text-[10px] text-gray-500 uppercase tracking-widest block mt-1 font-mono">
              Admin Portal Secure Sign-In
            </span>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {loginError && (
              <div className="flex items-center gap-2 p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Username or Email</label>
              <input
                type="text"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="e.g. admin"
                required
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 focus:border-[#D8A234] focus:ring-1 focus:ring-[#D8A234] text-white placeholder-gray-600 transition-all font-sans text-sm focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Password</label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 focus:border-[#D8A234] focus:ring-1 focus:ring-[#D8A234] text-white placeholder-gray-600 transition-all font-sans text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-[#D8A234] hover:bg-[#c2912a] text-black font-sans font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer border border-[#D8A234] shadow-lg shadow-[#D8A234]/15"
            >
              Authenticate Portal
            </button>
          </form>

          <div className="mt-8 text-center border-t border-white/5 pt-6">
            <p className="text-[10px] text-gray-600 font-mono">
              Secured with JSON Web Token (JWT) + Hashed Cryptographic Keys.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // AUTHENTICATED ADMIN LAYOUT
  // ==========================================
  const sidebarItems = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "products", label: "Products", icon: <Utensils className="w-4 h-4" /> },
    { id: "categories", label: "Categories", icon: <Tags className="w-4 h-4" /> },
    { id: "specials", label: "Specials Offers", icon: <Sparkles className="w-4 h-4" /> },
    { id: "gallery", label: "Gallery Media", icon: <ImageIcon className="w-4 h-4" /> },
    { id: "hero", label: "Hero Banner", icon: <Sliders className="w-4 h-4" /> },
    { id: "testimonials", label: "Diner Reviews", icon: <MessageSquare className="w-4 h-4" /> },
    { id: "settings", label: "Website Settings", icon: <Settings className="w-4 h-4" /> },
    { id: "account", label: "Account Profile", icon: <User className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#0d0d0d] pt-24 text-white font-sans flex flex-col">
      {/* Dynamic Status Notifications */}
      <div className="fixed top-24 right-4 z-50 space-y-2 max-w-sm pointer-events-none">
        {successMsg && (
          <div className="flex items-center gap-3 p-4 rounded-xl border border-green-500/20 bg-green-500/10 text-green-400 text-xs shadow-xl shadow-black/40 animate-slide-in pointer-events-auto">
            <CheckCircle className="w-4 h-4 shrink-0 text-green-500" />
            <p className="font-sans font-medium">{successMsg}</p>
          </div>
        )}
        {errorMsg && (
          <div className="flex items-center gap-3 p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-xs shadow-xl shadow-black/40 animate-slide-in pointer-events-auto">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <p className="font-sans font-medium">{errorMsg}</p>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col md:flex-row gap-8 pb-16">
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 shrink-0">
          <div className="glass-panel rounded-2xl border border-white/5 p-4 space-y-1.5 shadow-lg shadow-black/30">
            <div className="px-3 py-3 border-b border-white/5 mb-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider block">Currently Signed In</span>
                <span className="text-xs text-white font-semibold block uppercase tracking-wide">
                  {accountForm.username || "Admin Profile"}
                </span>
              </div>
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            </div>

            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  // Reset edit states upon switching tabs
                  setIsEditingProduct(null);
                  setIsEditingCategory(null);
                  setIsEditingSpecial(null);
                  setIsEditingHour(null);
                  setIsEditingTestimonial(null);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? "bg-[#D8A234] text-black"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors cursor-pointer pt-6 border-t border-white/5 mt-4"
            >
              <LogOut className="w-4 h-4" />
              Sign Out Securely
            </button>
          </div>
        </div>

        {/* Content Panel */}
        <div className="flex-1 min-w-0">
          <div className="glass-panel rounded-2xl border border-white/5 p-6 sm:p-8 shadow-lg shadow-black/30">
            {/* OVERVIEW PANEL */}
            {activeTab === "overview" && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wider text-white">
                    Dashboard Overview
                  </h2>
                  <p className="text-xs text-gray-400 font-sans mt-1">
                    System parameters, product counts, and active items loaded in SQLite.
                  </p>
                </div>

                {/* Counter metrics Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white/5 border border-white/5 p-5 rounded-2xl text-center">
                    <span className="font-mono text-3xl font-extrabold text-[#D8A234]">
                      {products.length}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono block uppercase tracking-wider mt-1">
                      Total Products
                    </span>
                  </div>
                  <div className="bg-white/5 border border-white/5 p-5 rounded-2xl text-center">
                    <span className="font-mono text-3xl font-extrabold text-[#D8A234]">
                      {categories.length}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono block uppercase tracking-wider mt-1">
                      Categories
                    </span>
                  </div>
                  <div className="bg-white/5 border border-white/5 p-5 rounded-2xl text-center">
                    <span className="font-mono text-3xl font-extrabold text-[#D8A234]">
                      {specials.filter((s) => s.isActive).length}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono block uppercase tracking-wider mt-1">
                      Active Specials
                    </span>
                  </div>
                  <div className="bg-white/5 border border-white/5 p-5 rounded-2xl text-center">
                    <span className="font-mono text-3xl font-extrabold text-[#D8A234]">
                      {gallery.length}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono block uppercase tracking-wider mt-1">
                      Gallery Images
                    </span>
                  </div>
                </div>

                {/* Quick Info Block */}
                <div className="bg-[#D8A234]/5 border border-[#D8A234]/15 rounded-2xl p-6 flex gap-4">
                  <div className="p-3 bg-[#D8A234]/10 rounded-xl h-fit text-[#D8A234]">
                    <LayoutDashboard className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display font-semibold text-white uppercase text-xs tracking-wider mb-1">
                      Welcome to Jack's Grill Console
                    </h4>
                    <p className="text-gray-400 text-xs leading-relaxed font-sans">
                      All changes made here are saved directly into your secure backend database. Website visitors instantly receive updated menus, pricing, availability states, and promotional popup offers without needing to reboot servers or reload page codes!
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* PRODUCTS TAB */}
            {activeTab === "products" && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wider text-white">
                      Product Management
                    </h2>
                    <p className="text-xs text-gray-400 font-sans mt-1">
                      Create, update, delete, toggle availability, or upload photos of restaurant dishes.
                    </p>
                  </div>
                </div>

                {/* Form area */}
                <div className="bg-white/5 border border-white/5 rounded-2xl p-6">
                  <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-4 pb-3 border-b border-white/5 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#D8A234]" />
                    {isEditingProduct ? "Edit Product Details" : "Create New Meal Item"}
                  </h3>

                  <form onSubmit={handleProductSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Product Name</label>
                      <input
                        type="text"
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="e.g. Steak and Chips"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Price (ZAR - R)</label>
                      <input
                        type="text"
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        placeholder="e.g. 155.00"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Description</label>
                      <textarea
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        placeholder="e.g. Tender flame-grilled T-Bone steak basted in special recipe..."
                        className="w-full h-20 px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-sans"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Category</label>
                      <select
                        value={productForm.categoryId}
                        onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                      >
                        <option value="" disabled>Select category</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Sort Index (order)</label>
                      <input
                        type="number"
                        value={productForm.sortOrder}
                        onChange={(e) => setProductForm({ ...productForm, sortOrder: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    {/* Image uploads block */}
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block">Product Image</label>
                      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                        <input
                          type="text"
                          value={productForm.image}
                          onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                          placeholder="Image URL or upload file"
                          className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                        <div className="relative shrink-0 flex items-center justify-center border border-[#D8A234]/30 hover:border-[#D8A234] bg-[#D8A234]/5 text-[#D8A234] hover:bg-[#D8A234] hover:text-black rounded-xl cursor-pointer p-3 transition-colors text-xs font-semibold uppercase">
                          <Upload className="w-4 h-4 mr-2" />
                          <span>Upload File</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, (url) => setProductForm({ ...productForm, image: url }))}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>
                      {productForm.image && (
                        <div className="mt-2 h-20 w-32 rounded-lg overflow-hidden border border-white/10">
                          <img src={productForm.image} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    {/* Checkbox fields */}
                    <div className="flex gap-6 md:col-span-2 py-2">
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-300">
                        <input
                          type="checkbox"
                          checked={productForm.isAvailable}
                          onChange={(e) => setProductForm({ ...productForm, isAvailable: e.target.checked })}
                          className="h-4 w-4 rounded border-white/10 bg-black text-[#D8A234] focus:ring-[#D8A234]"
                        />
                        <span>Is Available for Ordering</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-300">
                        <input
                          type="checkbox"
                          checked={productForm.isFeatured}
                          onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                          className="h-4 w-4 rounded border-white/10 bg-black text-[#D8A234] focus:ring-[#D8A234]"
                        />
                        <span>Feature on Menu (Umdeni Pick Badge)</span>
                      </label>
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-3 border-t border-white/5 pt-4 mt-2">
                      {isEditingProduct && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingProduct(null);
                            setProductForm({
                              name: "",
                              description: "",
                              price: "",
                              image: "",
                              categoryId: categories[0]?.id || "",
                              isAvailable: true,
                              isFeatured: false,
                              sortOrder: 0,
                            });
                          }}
                          className="px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-white hover:bg-white/5 border border-white/10 transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-[#D8A234] text-black font-semibold text-xs uppercase tracking-wider border border-[#D8A234] shadow-lg shadow-[#D8A234]/10 hover:bg-[#c2912a] transition-all cursor-pointer"
                      >
                        {isEditingProduct ? "Update Meal Item" : "Publish Meal Item"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Products List Table */}
                <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-white/5">
                    <h4 className="font-display font-semibold text-white text-xs uppercase tracking-wider">All Dishes</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                      <thead className="bg-black/30 text-gray-400 uppercase text-[9px] tracking-widest font-mono">
                        <tr>
                          <th className="p-4">Thumbnail</th>
                          <th className="p-4">Name</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Price</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {products.map((p) => (
                          <tr key={p.id} className="hover:bg-white/5">
                            <td className="p-4">
                              <div className="h-10 w-14 rounded-lg overflow-hidden border border-white/10">
                                <img src={p.image} className="w-full h-full object-cover" />
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="font-semibold text-white block">{p.name}</span>
                              <span className="text-[10px] text-gray-400 truncate max-w-xs block font-light">
                                {p.description}
                              </span>
                            </td>
                            <td className="p-4 text-gray-300 font-medium">
                              {p.category?.name || "Uncategorized"}
                            </td>
                            <td className="p-4 font-mono text-[#D8A234] font-semibold">
                              R {p.price.toFixed(2)}
                            </td>
                            <td className="p-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold uppercase ${
                                  p.isAvailable
                                    ? "bg-green-500/10 text-green-400 border border-green-500/20"
                                    : "bg-red-500/10 text-red-400 border border-red-500/20"
                                }`}
                              >
                                {p.isAvailable ? "Available" : "Sold Out"}
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-2">
                              <button
                                onClick={() => startEditProduct(p)}
                                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg border border-white/10 transition-colors cursor-pointer"
                                title="Edit Product"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg border border-red-500/10 transition-colors cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {products.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                      No products registered. Start by adding a mouth-watering meal!
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* CATEGORIES TAB */}
            {activeTab === "categories" && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wider text-white">
                    Category Management
                  </h2>
                  <p className="text-xs text-gray-400 font-sans mt-1">
                    Manage food categories. Changes reflect directly in tab filters.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  {/* Form */}
                  <div className="bg-white/5 border border-white/5 p-6 rounded-2xl">
                    <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-4 pb-3 border-b border-white/5">
                      {isEditingCategory ? "Edit Category Name" : "Add Food Category"}
                    </h3>

                    <form onSubmit={handleCategorySubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Category Name</label>
                        <input
                          type="text"
                          value={categoryFormName}
                          onChange={(e) => setCategoryFormName(e.target.value)}
                          placeholder="e.g. Traditional Sides"
                          required
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        {isEditingCategory && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingCategory(null);
                              setCategoryFormName("");
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          className="px-5 py-3 rounded-xl bg-[#D8A234] text-black font-semibold text-xs uppercase tracking-wider border border-[#D8A234] transition-colors cursor-pointer"
                        >
                          {isEditingCategory ? "Update Name" : "Add Category"}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* List */}
                  <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
                    <div className="p-4 border-b border-white/5">
                      <h4 className="font-display font-semibold text-white text-xs uppercase tracking-wider">Available Categories</h4>
                    </div>
                    <div className="divide-y divide-white/5">
                      {categories.map((c) => (
                        <div key={c.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                          <div>
                            <span className="font-semibold text-white block text-sm">{c.name}</span>
                            <span className="text-[10px] text-gray-400 font-mono">slug: {c.slug}</span>
                          </div>
                          <div className="space-x-2">
                            <button
                              onClick={() => startEditCategory(c)}
                              className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg border border-white/10 transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(c.id)}
                              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg border border-red-500/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {categories.length === 0 && (
                        <div className="p-8 text-center text-gray-500 text-xs">No categories listed.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SPECIALS Offers TAB */}
            {activeTab === "specials" && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wider text-white">
                    Specials & Offers
                  </h2>
                  <p className="text-xs text-gray-400 font-sans mt-1">
                    Manage active specials and popup timing triggers (Display Delay, Display Duration, Start/End Dates).
                  </p>
                </div>

                {/* Specials Form */}
                <div className="bg-white/5 border border-white/5 p-6 rounded-2xl">
                  <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-4 pb-3 border-b border-white/5">
                    {isEditingSpecial ? "Edit Promotional Special" : "Create Promotional Special Popup"}
                  </h3>

                  <form onSubmit={handleSpecialSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Promotion Title</label>
                      <input
                        type="text"
                        value={specialForm.title}
                        onChange={(e) => setSpecialForm({ ...specialForm, title: e.target.value })}
                        placeholder="e.g. Sunday Umdeni Roast Deal"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Special Price (ZAR, optional)</label>
                      <input
                        type="text"
                        value={specialForm.price}
                        onChange={(e) => setSpecialForm({ ...specialForm, price: e.target.value })}
                        placeholder="e.g. 199.00"
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Promo Description</label>
                      <textarea
                        value={specialForm.description}
                        onChange={(e) => setSpecialForm({ ...specialForm, description: e.target.value })}
                        placeholder="Detail the deal nicely..."
                        required
                        className="w-full h-20 px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-sans"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Display Delay (Seconds)</label>
                      <input
                        type="number"
                        value={specialForm.displayDelay}
                        onChange={(e) => setSpecialForm({ ...specialForm, displayDelay: parseInt(e.target.value) || 3 })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Display Duration (Seconds)</label>
                      <input
                        type="number"
                        value={specialForm.displayDuration}
                        onChange={(e) => setSpecialForm({ ...specialForm, displayDuration: parseInt(e.target.value) || 15 })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Active From Date</label>
                      <input
                        type="datetime-local"
                        value={specialForm.startDate}
                        onChange={(e) => setSpecialForm({ ...specialForm, startDate: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Active To Date</label>
                      <input
                        type="datetime-local"
                        value={specialForm.endDate}
                        onChange={(e) => setSpecialForm({ ...specialForm, endDate: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block">Promo Image</label>
                      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                        <input
                          type="text"
                          value={specialForm.image}
                          onChange={(e) => setSpecialForm({ ...specialForm, image: e.target.value })}
                          placeholder="Promo Image URL or upload file"
                          className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                        <div className="relative shrink-0 flex items-center justify-center border border-[#D8A234]/30 hover:border-[#D8A234] bg-[#D8A234]/5 text-[#D8A234] hover:bg-[#D8A234] hover:text-black rounded-xl cursor-pointer p-3 transition-colors text-xs font-semibold uppercase">
                          <Upload className="w-4 h-4 mr-2" />
                          <span>Upload File</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, (url) => setSpecialForm({ ...specialForm, image: url }))}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>
                      {specialForm.image && (
                        <div className="mt-2 h-20 w-32 rounded-lg overflow-hidden border border-white/10">
                          <img src={specialForm.image} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-6 md:col-span-2 py-2">
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-300">
                        <input
                          type="checkbox"
                          checked={specialForm.isActive}
                          onChange={(e) => setSpecialForm({ ...specialForm, isActive: e.target.checked })}
                          className="h-4 w-4 rounded border-white/10 bg-black text-[#D8A234] focus:ring-[#D8A234]"
                        />
                        <span>Is Active (Trigger Website Popup Overlay)</span>
                      </label>
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-3 border-t border-white/5 pt-4">
                      {isEditingSpecial && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingSpecial(null);
                            setSpecialForm({
                              title: "",
                              description: "",
                              image: "",
                              price: "",
                              startDate: "",
                              endDate: "",
                              displayDelay: 3,
                              displayDuration: 15,
                              isActive: true,
                            });
                          }}
                          className="px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-[#D8A234] text-black font-semibold text-xs uppercase tracking-wider border border-[#D8A234] transition-colors cursor-pointer"
                      >
                        {isEditingSpecial ? "Save Offer Updates" : "Publish Offer"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Specials List Table */}
                <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-white/5">
                    <h4 className="font-display font-semibold text-white text-xs uppercase tracking-wider">Promotions History</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                      <thead className="bg-black/30 text-gray-400 uppercase text-[9px] tracking-widest font-mono">
                        <tr>
                          <th className="p-4">Visual</th>
                          <th className="p-4">Offer Title</th>
                          <th className="p-4">Price</th>
                          <th className="p-4">Triggers</th>
                          <th className="p-4">State</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {specials.map((s) => (
                          <tr key={s.id} className="hover:bg-white/5">
                            <td className="p-4">
                              <div className="h-10 w-14 rounded-lg overflow-hidden border border-white/10">
                                <img src={s.image} className="w-full h-full object-cover" />
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="font-semibold text-white block">{s.title}</span>
                              <span className="text-[10px] text-gray-400 truncate max-w-xs block font-light">
                                {s.description}
                              </span>
                            </td>
                            <td className="p-4 font-mono text-[#D8A234]">
                              {s.price ? `R ${s.price.toFixed(2)}` : "None"}
                            </td>
                            <td className="p-4 text-gray-300 font-mono text-[10px]">
                              Delay: {s.displayDelay}s | Duration: {s.displayDuration}s
                            </td>
                            <td className="p-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold uppercase ${
                                  s.isActive
                                    ? "bg-green-500/10 text-green-400 border border-green-500/20"
                                    : "bg-red-500/10 text-red-400 border border-red-500/20"
                                }`}
                              >
                                {s.isActive ? "Active" : "Paused"}
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-2">
                              <button
                                onClick={() => startEditSpecial(s)}
                                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg border border-white/10 transition-colors cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSpecial(s.id)}
                                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg border border-red-500/10 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {specials.length === 0 && (
                    <div className="p-8 text-center text-gray-500">No specials loaded in DB.</div>
                  )}
                </div>
              </div>
            )}

            {/* GALLERY TAB */}
            {activeTab === "gallery" && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wider text-white">
                    Gallery Management
                  </h2>
                  <p className="text-xs text-gray-400 font-sans mt-1">
                    Upload beautiful restaurant and culinary images.
                  </p>
                </div>

                {/* Upload Form */}
                <div className="bg-white/5 border border-white/5 p-6 rounded-2xl">
                  <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-4 pb-3 border-b border-white/5">
                    Upload Gallery Photo
                  </h3>

                  <form onSubmit={handleGallerySubmit} className="space-y-5">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block">Image Source File</label>
                      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                        <input
                          type="text"
                          value={galleryImage}
                          onChange={(e) => setGalleryImage(e.target.value)}
                          placeholder="Select image file or paste URL link"
                          className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                        <div className="relative shrink-0 flex items-center justify-center border border-[#D8A234]/30 hover:border-[#D8A234] bg-[#D8A234]/5 text-[#D8A234] hover:bg-[#D8A234] hover:text-black rounded-xl cursor-pointer p-3 transition-colors text-xs font-semibold uppercase">
                          <Upload className="w-4 h-4 mr-2" />
                          <span>Choose File</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, (url) => setGalleryImage(url))}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>
                      {galleryImage && (
                        <div className="mt-2 h-20 w-32 rounded-lg overflow-hidden border border-white/10">
                          <img src={galleryImage} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Photo Caption (Short Description)</label>
                      <input
                        type="text"
                        value={galleryCaption}
                        onChange={(e) => setGalleryCaption(e.target.value)}
                        placeholder="e.g. Sizzling T-Bone Steaks on Grill"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-[#D8A234] text-black font-semibold text-xs uppercase tracking-wider border border-[#D8A234] transition-colors cursor-pointer"
                      >
                        Publish to Gallery
                      </button>
                    </div>
                  </form>
                </div>

                {/* Grid list with delete toggles */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {gallery.map((g) => (
                    <div key={g.id} className="relative rounded-xl overflow-hidden aspect-video border border-white/5 bg-white/5 group shadow-md shadow-black/15">
                      <img src={g.imageUrl} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                        <p className="text-[10px] text-white truncate max-w-full font-sans">{g.caption}</p>
                        <button
                          onClick={() => handleDeleteGallery(g.id)}
                          className="self-end p-1.5 bg-red-600 hover:bg-red-500 rounded-lg text-white text-xs border border-red-500 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* HERO SETTINGS TAB */}
            {activeTab === "hero" && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wider text-white">
                    Hero Section Config
                  </h2>
                  <p className="text-xs text-gray-400 font-sans mt-1">
                    Modify title headlines, subtitles, and backgrounds displaying on the home section.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/5 p-6 rounded-2xl">
                  <form onSubmit={handleHeroSubmit} className="space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Main Headline</label>
                      <input
                        type="text"
                        value={heroForm.title}
                        onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Subtitle Text</label>
                      <textarea
                        value={heroForm.subtitle}
                        onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                        required
                        className="w-full h-24 px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-sans"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block">Background Banner Image</label>
                      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                        <input
                          type="text"
                          value={heroForm.bgImage}
                          onChange={(e) => setHeroForm({ ...heroForm, bgImage: e.target.value })}
                          required
                          className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                        <div className="relative shrink-0 flex items-center justify-center border border-[#D8A234]/30 hover:border-[#D8A234] bg-[#D8A234]/5 text-[#D8A234] hover:bg-[#D8A234] hover:text-black rounded-xl cursor-pointer p-3 transition-colors text-xs font-semibold uppercase">
                          <Upload className="w-4 h-4 mr-2" />
                          <span>Change Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, (url) => setHeroForm({ ...heroForm, bgImage: url }))}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>
                      {heroForm.bgImage && (
                        <div className="mt-2 h-24 rounded-lg overflow-hidden border border-white/10 max-w-sm">
                          <img src={heroForm.bgImage} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Button Text CTA</label>
                      <input
                        type="text"
                        value={heroForm.btnText}
                        onChange={(e) => setHeroForm({ ...heroForm, btnText: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-[#D8A234] text-black font-semibold text-xs uppercase tracking-wider border border-[#D8A234] transition-colors cursor-pointer"
                      >
                        Save Hero Setup
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* TESTIMONIALS (Reviews) TAB */}
            {activeTab === "testimonials" && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wider text-white">
                    Diner Reviews
                  </h2>
                  <p className="text-xs text-gray-400 font-sans mt-1">
                    Manage testimonials which slide infinitely in the reviews carousel.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  {/* Form */}
                  <div className="bg-white/5 border border-white/5 p-6 rounded-2xl">
                    <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-4 pb-3 border-b border-white/5">
                      {isEditingTestimonial ? "Edit Review Details" : "Manually Add Review"}
                    </h3>

                    <form onSubmit={handleTestimonialSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Diner Name</label>
                        <input
                          type="text"
                          value={testimonialForm.name}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                          placeholder="e.g. Sipho Nkosi"
                          required
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Rating (1 to 5 Stars)</label>
                        <select
                          value={testimonialForm.rating}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, rating: parseInt(e.target.value) || 5 })}
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                        >
                          <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                          <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                          <option value="3">⭐⭐⭐ (3 Stars)</option>
                          <option value="2">⭐⭐ (2 Stars)</option>
                          <option value="1">⭐ (1 Star)</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Diner Comment</label>
                        <textarea
                          value={testimonialForm.comment}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, comment: e.target.value })}
                          placeholder="What did they like about the food?"
                          required
                          className="w-full h-24 px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-sans"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        {isEditingTestimonial && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingTestimonial(null);
                              setTestimonialForm({ name: "", rating: 5, comment: "" });
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          className="px-5 py-3 rounded-xl bg-[#D8A234] text-black font-semibold text-xs uppercase tracking-wider border border-[#D8A234] transition-colors cursor-pointer"
                        >
                          {isEditingTestimonial ? "Save Updates" : "Publish Review"}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* List */}
                  <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
                    <div className="p-4 border-b border-white/5">
                      <h4 className="font-display font-semibold text-white text-xs uppercase tracking-wider">Diner Testimonials</h4>
                    </div>
                    <div className="divide-y divide-white/5">
                      {testimonials.map((t) => (
                        <div key={t.id} className="p-4 flex flex-col justify-between hover:bg-white/5 transition-colors text-xs font-sans gap-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="font-semibold text-white block text-sm">{t.name}</span>
                              <span className="text-[#D8A234] block font-mono text-[10px] mt-0.5">{"★".repeat(t.rating)}</span>
                            </div>
                            <div className="space-x-1 shrink-0">
                              <button
                                onClick={() => startEditTestimonial(t)}
                                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg border border-white/10 transition-colors cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteTestimonial(t.id)}
                                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg border border-red-500/10 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-gray-400 font-light leading-relaxed">{t.comment}</p>
                        </div>
                      ))}
                      {testimonials.length === 0 && (
                        <div className="p-8 text-center text-gray-500 text-xs">No reviews listed.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* WEBSITE SETTINGS TAB */}
            {activeTab === "settings" && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wider text-white">
                    Website Settings
                  </h2>
                  <p className="text-xs text-gray-400 font-sans mt-1">
                    Configure restaurant metadata, direct phones/emails, opening hours, and embedded maps.
                  </p>
                </div>

                {/* Form WebsiteSettings */}
                <div className="bg-white/5 border border-white/5 p-6 rounded-2xl">
                  <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-4 pb-3 border-b border-white/5">
                    Contact & Branding Details
                  </h3>

                  <form onSubmit={handleSettingsSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Brand Logo Upload */}
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block">Restaurant Logo</label>
                      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                        <input
                          type="text"
                          value={settingsForm.logoUrl}
                          onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                          placeholder="Logo image URL or upload logo file"
                          className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                        <div className="relative shrink-0 flex items-center justify-center border border-[#D8A234]/30 hover:border-[#D8A234] bg-[#D8A234]/5 text-[#D8A234] hover:bg-[#D8A234] hover:text-black rounded-xl cursor-pointer p-3 transition-colors text-xs font-semibold uppercase">
                          <Upload className="w-4 h-4 mr-2" />
                          <span>Upload Logo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, (url) => setSettingsForm({ ...settingsForm, logoUrl: url }))}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>
                      {settingsForm.logoUrl && (
                        <div className="mt-2 flex items-center gap-4">
                          <div className="h-16 w-16 rounded-full overflow-hidden border border-white/10 bg-white p-1 flex items-center justify-center">
                            <img src={settingsForm.logoUrl} className="w-full h-full object-cover rounded-full" alt="Logo Preview" />
                          </div>
                          <span className="text-xs text-gray-400">Logo Preview (Circular Navbar / Footer display)</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Restaurant Name</label>
                      <input
                        type="text"
                        value={settingsForm.restaurantName}
                        onChange={(e) => setSettingsForm({ ...settingsForm, restaurantName: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Slogan</label>
                      <input
                        type="text"
                        value={settingsForm.slogan}
                        onChange={(e) => setSettingsForm({ ...settingsForm, slogan: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Phone Call Number</label>
                      <input
                        type="text"
                        value={settingsForm.phone}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">WhatsApp Ordering Number</label>
                      <input
                        type="text"
                        value={settingsForm.whatsapp}
                        onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Branding Email Address</label>
                      <input
                        type="email"
                        value={settingsForm.email}
                        onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Facebook Page Link</label>
                      <input
                        type="text"
                        value={settingsForm.facebookUrl}
                        onChange={(e) => setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Instagram Link</label>
                      <input
                        type="text"
                        value={settingsForm.instagramUrl}
                        onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Twitter Link</label>
                      <input
                        type="text"
                        value={settingsForm.twitterUrl}
                        onChange={(e) => setSettingsForm({ ...settingsForm, twitterUrl: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Physical Address</label>
                      <input
                        type="text"
                        value={settingsForm.address}
                        onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Google Maps Embed Link (Iframe Src URL)</label>
                      <input
                        type="text"
                        value={settingsForm.googleMapUrl}
                        onChange={(e) => setSettingsForm({ ...settingsForm, googleMapUrl: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-[10px] focus:outline-none font-mono"
                      />
                    </div>

                    <div className="md:col-span-2 flex justify-end pt-2">
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-[#D8A234] text-black font-semibold text-xs uppercase tracking-wider border border-[#D8A234] transition-colors cursor-pointer"
                      >
                        Save Branding Details
                      </button>
                    </div>
                  </form>
                </div>

                {/* Opening Hours list & Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  {/* Hours Form */}
                  <div className="bg-white/5 border border-white/5 p-6 rounded-2xl">
                    <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-4 pb-3 border-b border-white/5">
                      {isEditingHour ? "Edit Hours Block" : "Add Opening Hours Block"}
                    </h3>

                    <form onSubmit={handleHoursSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Day Range</label>
                        <input
                          type="text"
                          value={hoursForm.dayRange}
                          onChange={(e) => setHoursForm({ ...hoursForm, dayRange: e.target.value })}
                          placeholder="e.g. Monday - Thursday"
                          required
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Time Range</label>
                        <input
                          type="text"
                          value={hoursForm.hours}
                          onChange={(e) => setHoursForm({ ...hoursForm, hours: e.target.value })}
                          placeholder="e.g. 10:00 - 21:00"
                          disabled={hoursForm.isClosed}
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                        />
                      </div>

                      <div className="py-1">
                        <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-300">
                          <input
                            type="checkbox"
                            checked={hoursForm.isClosed}
                            onChange={(e) => setHoursForm({ ...hoursForm, isClosed: e.target.checked })}
                            className="h-4 w-4 rounded border-white/10 bg-black text-[#D8A234] focus:ring-[#D8A234]"
                          />
                          <span>Closed All Day</span>
                        </label>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        {isEditingHour && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingHour(null);
                              setHoursForm({ dayRange: "", hours: "", isClosed: false });
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          className="px-5 py-3 rounded-xl bg-[#D8A234] text-black font-semibold text-xs uppercase tracking-wider border border-[#D8A234] transition-colors cursor-pointer"
                        >
                          {isEditingHour ? "Save Updates" : "Add Hours Block"}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Hours List */}
                  <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
                    <div className="p-4 border-b border-white/5">
                      <h4 className="font-display font-semibold text-white text-xs uppercase tracking-wider">Registered Hours</h4>
                    </div>
                    <div className="divide-y divide-white/5">
                      {hours.map((h) => (
                        <div key={h.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors text-xs font-sans">
                          <div>
                            <span className="font-semibold text-white block text-sm">{h.dayRange}</span>
                            <span className={`font-mono text-xs ${h.isClosed ? "text-red-500 font-bold" : "text-[#D8A234]"}`}>
                              {h.isClosed ? "Closed" : h.hours}
                            </span>
                          </div>
                          <div className="space-x-2 shrink-0">
                            <button
                              onClick={() => startEditHour(h)}
                              className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg border border-white/10 transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteHour(h.id)}
                              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg border border-red-500/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ACCOUNT TAB */}
            {activeTab === "account" && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wider text-white">
                    Account Profile Settings
                  </h2>
                  <p className="text-xs text-gray-400 font-sans mt-1">
                    Change administrative user credentials, phone numbers, and hash new credentials.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/5 p-6 rounded-2xl">
                  <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-4 pb-3 border-b border-white/5">
                    Credentials Form
                  </h3>

                  <form onSubmit={handleAccountSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Username</label>
                        <input
                          type="text"
                          value={accountForm.username}
                          onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })}
                          required
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Email</label>
                        <input
                          type="email"
                          value={accountForm.email}
                          onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
                          required
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                        />
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Phone</label>
                        <input
                          type="text"
                          value={accountForm.phone}
                          onChange={(e) => setAccountForm({ ...accountForm, phone: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none font-mono"
                        />
                      </div>

                      <div className="space-y-1.5 pt-4 border-t border-white/5 md:col-span-2">
                        <span className="text-gray-400 text-xs font-semibold block uppercase tracking-wider mb-2">Change Password (Optional)</span>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">New Password</label>
                        <input
                          type="password"
                          value={accountForm.newPassword}
                          onChange={(e) => setAccountForm({ ...accountForm, newPassword: e.target.value })}
                          placeholder="Leave blank to keep current"
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Current Password</label>
                        <input
                          type="password"
                          value={accountForm.currentPassword}
                          onChange={(e) => setAccountForm({ ...accountForm, currentPassword: e.target.value })}
                          placeholder="Required for password updates"
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0d0d0d] focus:border-[#D8A234] text-white transition-all text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-white/5">
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-[#D8A234] text-black font-semibold text-xs uppercase tracking-wider border border-[#D8A234] transition-colors cursor-pointer"
                      >
                        Save Profile Updates
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Custom Delete Confirmation Modal */}
      {deleteConfirmation && deleteConfirmation.isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#121212] border border-white/10 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setDeleteConfirmation(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-3 text-red-500 mb-4">
              <AlertCircle className="w-6 h-6 flex-shrink-0 animate-pulse" />
              <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">
                Confirm Deletion
              </h3>
            </div>
            
            <p className="text-gray-300 text-sm mb-6">
              Are you sure you want to permanently delete the {deleteConfirmation.type} <strong className="text-[#D8A234]">"{deleteConfirmation.title}"</strong>?
              {deleteConfirmation.type === "category" && (
                <span className="block mt-2 text-xs text-red-400 font-semibold uppercase tracking-wider leading-relaxed">
                  ⚠️ DANGER: This will also permanently delete all products registered under this category!
                </span>
              )}
            </p>
            
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmation(null)}
                className="px-4 py-2 border border-white/10 hover:bg-white/5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteAction}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 border border-red-500 hover:border-red-600 rounded-xl text-xs font-semibold text-white transition-all cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
