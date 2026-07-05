import { 
  WebsiteSettings, 
  OpeningHours, 
  HeroConfig, 
  Category, 
  Product, 
  Special, 
  GalleryItem, 
  Testimonial 
} from "../types.js";

const API_BASE = "/api";

// Helper for auth headers
function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem("jacks_admin_token");
  return token ? { "Authorization": `Bearer ${token}` } : {};
}

export const api = {
  // ==========================================
  // PUBLIC ENDPOINTS
  // ==========================================
  async getSettings(): Promise<{ settings: WebsiteSettings; openingHours: OpeningHours[] }> {
    const res = await fetch(`${API_BASE}/public/settings`);
    if (!res.ok) throw new Error("Failed to load settings");
    return res.json();
  },

  async getHero(): Promise<HeroConfig> {
    const res = await fetch(`${API_BASE}/public/hero`);
    if (!res.ok) throw new Error("Failed to load hero");
    return res.json();
  },

  async getCategories(): Promise<Category[]> {
    const res = await fetch(`${API_BASE}/public/categories`);
    if (!res.ok) throw new Error("Failed to load categories");
    return res.json();
  },

  async getProducts(): Promise<Product[]> {
    const res = await fetch(`${API_BASE}/public/products`);
    if (!res.ok) throw new Error("Failed to load products");
    return res.json();
  },

  async getSpecials(): Promise<Special[]> {
    const res = await fetch(`${API_BASE}/public/specials`);
    if (!res.ok) throw new Error("Failed to load specials");
    return res.json();
  },

  async getGallery(): Promise<GalleryItem[]> {
    const res = await fetch(`${API_BASE}/public/gallery`);
    if (!res.ok) throw new Error("Failed to load gallery");
    return res.json();
  },

  async getTestimonials(): Promise<Testimonial[]> {
    const res = await fetch(`${API_BASE}/public/testimonials`);
    if (!res.ok) throw new Error("Failed to load reviews");
    return res.json();
  },

  // ==========================================
  // AUTH ENDPOINTS
  // ==========================================
  async login(username: string, password: string): Promise<{ token: string; user: any }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Login failed");
    }
    return res.json();
  },

  async getMe(): Promise<any> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Unauthorized");
    return res.json();
  },

  async updateProfile(data: any): Promise<any> {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update profile");
    }
    return res.json();
  },

  // ==========================================
  // ADMIN CRUD ENDPOINTS
  // ==========================================

  // Upload file
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("image", file);

    const res = await fetch(`${API_BASE}/admin/upload`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Image upload failed");
    }
    const data = await res.json();
    return data.imageUrl;
  },

  // Products CRUD
  async createProduct(product: any): Promise<Product> {
    const res = await fetch(`${API_BASE}/admin/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(product),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create product");
    }
    return res.json();
  },

  async updateProduct(id: string, product: any): Promise<Product> {
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(product),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update product");
    }
    return res.json();
  },

  async deleteProduct(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to delete product");
    }
  },

  // Categories CRUD
  async createCategory(name: string): Promise<Category> {
    const res = await fetch(`${API_BASE}/admin/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create category");
    }
    return res.json();
  },

  async updateCategory(id: string, name: string): Promise<Category> {
    const res = await fetch(`${API_BASE}/admin/categories/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update category");
    }
    return res.json();
  },

  async deleteCategory(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/categories/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to delete category");
    }
  },

  // Gallery CRUD
  async createGalleryItem(imageUrl: string, caption: string): Promise<GalleryItem> {
    const res = await fetch(`${API_BASE}/admin/gallery`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ imageUrl, caption }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to save gallery item");
    }
    return res.json();
  },

  async deleteGalleryItem(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/gallery/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to delete gallery item");
    }
  },

  // Specials CRUD
  async createSpecial(special: any): Promise<Special> {
    const res = await fetch(`${API_BASE}/admin/specials`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(special),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create special");
    }
    return res.json();
  },

  async updateSpecial(id: string, special: any): Promise<Special> {
    const res = await fetch(`${API_BASE}/admin/specials/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(special),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update special");
    }
    return res.json();
  },

  async deleteSpecial(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/specials/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to delete special");
    }
  },

  // Testimonials CRUD
  async createTestimonial(testimonial: any): Promise<Testimonial> {
    const res = await fetch(`${API_BASE}/admin/testimonials`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(testimonial),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create review");
    }
    return res.json();
  },

  async updateTestimonial(id: string, testimonial: any): Promise<Testimonial> {
    const res = await fetch(`${API_BASE}/admin/testimonials/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(testimonial),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update review");
    }
    return res.json();
  },

  async deleteTestimonial(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/testimonials/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to delete review");
    }
  },

  // Hero settings
  async updateHero(hero: any): Promise<HeroConfig> {
    const res = await fetch(`${API_BASE}/admin/hero`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(hero),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update hero section");
    }
    return res.json();
  },

  // Website Settings
  async updateSettings(settings: any): Promise<WebsiteSettings> {
    const res = await fetch(`${API_BASE}/admin/settings`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(settings),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update settings");
    }
    return res.json();
  },

  // Opening hours CRUD
  async createOpeningHour(dayRange: string, hours: string, isClosed: boolean): Promise<OpeningHours> {
    const res = await fetch(`${API_BASE}/admin/hours`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ dayRange, hours, isClosed }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create opening hours");
    }
    return res.json();
  },

  async updateOpeningHour(id: string, dayRange: string, hours: string, isClosed: boolean): Promise<OpeningHours> {
    const res = await fetch(`${API_BASE}/admin/hours/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ dayRange, hours, isClosed }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update opening hours");
    }
    return res.json();
  },

  async deleteOpeningHour(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/hours/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to delete opening hours");
    }
  },
};
