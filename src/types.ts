export interface WebsiteSettings {
  id: string;
  restaurantName: string;
  slogan: string;
  logoUrl?: string | null;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  googleMapUrl: string;
}

export interface OpeningHours {
  id: string;
  dayRange: string;
  hours: string;
  isClosed: boolean;
}

export interface HeroConfig {
  id: string;
  title: string;
  subtitle: string;
  bgImage: string;
  btnText: string;
  btnLink: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  products?: Product[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  categoryId: string;
  category?: Category;
}

export interface Special {
  id: string;
  title: string;
  description: string;
  image: string;
  price?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  displayDelay: number;
  displayDuration: number;
  isActive: boolean;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  caption?: string | null;
}

export interface Testimonial {
  id: string;
  name: string;
  rating: number;
  comment: string;
  avatarUrl?: string | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
