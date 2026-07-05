import { Router, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import multer from "multer";
import path from "path";
import fs from "fs";
import { authenticateJWT, generateToken, AuthenticatedRequest } from "./auth.js";

const prisma = new PrismaClient();
const router = Router();

// Helper to delete associated local uploaded image
const deleteUploadedImage = (imageUrl: string | null | undefined) => {
  if (!imageUrl) return;
  if (imageUrl.startsWith("/uploads/")) {
    const fileName = imageUrl.replace("/uploads/", "");
    const filePath = path.join(process.cwd(), "uploads", fileName);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        console.log(`Successfully deleted uploaded image: ${filePath}`);
      } catch (err) {
        console.error(`Failed to delete uploaded image at ${filePath}:`, err);
      }
    }
  }
};

// Configure Multer for File Uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "upload-" + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only images are allowed (jpeg, jpg, png, gif, webp)"));
    }
  },
});

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================

// Get website settings
router.get("/public/settings", async (req, res) => {
  try {
    let settings = await prisma.websiteSettings.findFirst();
    if (!settings) {
      settings = await prisma.websiteSettings.create({
        data: {
          restaurantName: "Jack's Grill",
          slogan: "Family, Umdeni!",
          logoUrl: "/uploads/logo.jpg",
        },
      });
    } else if (!settings.logoUrl) {
      settings = await prisma.websiteSettings.update({
        where: { id: settings.id },
        data: { logoUrl: "/uploads/logo.jpg" },
      });
    }
    const openingHours = await prisma.openingHours.findMany({
      orderBy: { createdAt: "asc" },
    });
    res.json({ settings, openingHours });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve website settings" });
  }
});

// Get hero section
router.get("/public/hero", async (req, res) => {
  try {
    let hero = await prisma.hero.findFirst();
    if (!hero) {
      hero = await prisma.hero.create({
        data: {
          title: "FLAME-GRILLED MASTERPIECES",
          subtitle: "Taste the true spirit of South African grill.",
          bgImage: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=1600",
        },
      });
    }
    res.json(hero);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve hero section" });
  }
});

// Get categories with their products
router.get("/public/categories", async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        products: {
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { name: "asc" },
    });
    res.json(categories);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve categories" });
  }
});

// Get all products (including category)
router.get("/public/products", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
      orderBy: [{ category: { name: "asc" } }, { sortOrder: "asc" }],
    });
    res.json(products);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve products" });
  }
});

// Get active specials
router.get("/public/specials", async (req, res) => {
  try {
    const now = new Date();
    const specials = await prisma.special.findMany({
      where: {
        isActive: true,
        OR: [
          {
            AND: [
              { startDate: { lte: now } },
              { endDate: { gte: now } },
            ],
          },
          {
            startDate: null,
            endDate: null,
          },
        ],
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(specials);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve specials" });
  }
});

// Get gallery images
router.get("/public/gallery", async (req, res) => {
  try {
    const gallery = await prisma.gallery.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(gallery);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve gallery" });
  }
});

// Get testimonials
router.get("/public/testimonials", async (req, res) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(testimonials);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve testimonials" });
  }
});

// ==========================================
// AUTH ENDPOINTS
// ==========================================

// Login admin
router.post("/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({ error: "Username and password are required" });
      return;
    }

    // Auto-create default admin user if no users exist in the database
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      const hashedPassword = await bcrypt.hash("Password123", 10);
      await prisma.user.create({
        data: {
          username: "admin",
          email: "admin@jacksgrill.co.za",
          phone: "+27 71 123 4567",
          password: hashedPassword,
        },
      });
      console.log("Auto-seeded default admin user: admin / Password123");
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email: username },
        ],
      },
    });

    if (!user) {
      res.status(401).json({ error: "Invalid username/email or password" });
      return;
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      res.status(401).json({ error: "Invalid username/email or password" });
      return;
    }

    const token = generateToken({ id: user.id, username: user.username, email: user.email });
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Login failed" });
  }
});

// Get current profile
router.get("/auth/me", authenticateJWT as any, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, username: true, email: true, phone: true },
    });
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve user profile" });
  }
});

// Update profile / password
router.put("/auth/profile", authenticateJWT as any, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const { username, email, phone, currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const updateData: any = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;

    // Password change
    if (newPassword) {
      if (!currentPassword) {
        res.status(400).json({ error: "Current password is required to set a new password" });
        return;
      }
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) {
        res.status(400).json({ error: "Incorrect current password" });
        return;
      }
      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: { id: true, username: true, email: true, phone: true },
    });

    res.json(updatedUser);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update profile" });
  }
});

// ==========================================
// ADMIN CRUD ENDPOINTS (ALL SECURED)
// ==========================================

// --- IMAGE UPLOAD ---
router.post("/admin/upload", authenticateJWT as any, upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No image file provided" });
      return;
    }
    // Return relative URL that Express will serve statically
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "File upload failed" });
  }
});

// --- PRODUCTS ---
// Create Product
router.post("/admin/products", authenticateJWT as any, async (req, res) => {
  try {
    const { name, description, price, image, isAvailable, isFeatured, categoryId, sortOrder } = req.body;

    if (!name || !price || !categoryId || !image) {
      res.status(400).json({ error: "Name, price, category, and image are required" });
      return;
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: description || "",
        price: parseFloat(price),
        image,
        isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
        isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : false,
        sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : 0,
        categoryId,
      },
      include: { category: true },
    });

    res.status(201).json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to create product" });
  }
});

// Update Product
router.put("/admin/products/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, image, isAvailable, isFeatured, categoryId, sortOrder } = req.body;

    const data: any = {};
    if (name) data.name = name;
    if (description !== undefined) data.description = description;
    if (price !== undefined) data.price = parseFloat(price);
    if (image) data.image = image;
    if (isAvailable !== undefined) data.isAvailable = Boolean(isAvailable);
    if (isFeatured !== undefined) data.isFeatured = Boolean(isFeatured);
    if (categoryId) data.categoryId = categoryId;
    if (sortOrder !== undefined) data.sortOrder = parseInt(sortOrder);

    const product = await prisma.product.update({
      where: { id },
      data,
      include: { category: true },
    });

    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update product" });
  }
});

// Delete Product
router.delete("/admin/products/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the product first to obtain its associated image path
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (product) {
      deleteUploadedImage(product.image);
    }

    await prisma.product.delete({
      where: { id },
    });
    res.json({ message: "Product deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete product" });
  }
});

// --- CATEGORIES ---
// Create Category
router.post("/admin/categories", authenticateJWT as any, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      res.status(400).json({ error: "Category name is required" });
      return;
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    const category = await prisma.category.create({
      data: { name, slug },
    });
    res.status(201).json(category);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to create category" });
  }
});

// Update Category
router.put("/admin/categories/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name) {
      res.status(400).json({ error: "Category name is required" });
      return;
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    const category = await prisma.category.update({
      where: { id },
      data: { name, slug },
    });

    res.json(category);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update category" });
  }
});

// Delete Category
router.delete("/admin/categories/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find all products in this category first to clean up their images
    const productsInCat = await prisma.product.findMany({
      where: { categoryId: id },
    });

    for (const p of productsInCat) {
      deleteUploadedImage(p.image);
    }

    await prisma.category.delete({
      where: { id },
    });
    res.json({ message: "Category and all its associated products deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete category" });
  }
});

// --- GALLERY ---
// Create Gallery image
router.post("/admin/gallery", authenticateJWT as any, async (req, res) => {
  try {
    const { imageUrl, caption } = req.body;
    if (!imageUrl) {
      res.status(400).json({ error: "Image URL is required" });
      return;
    }

    const gallery = await prisma.gallery.create({
      data: { imageUrl, caption: caption || "" },
    });
    res.status(201).json(gallery);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to save gallery item" });
  }
});

// Delete Gallery image
router.delete("/admin/gallery/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find gallery item first to clean up its image
    const item = await prisma.gallery.findUnique({
      where: { id },
    });

    if (item) {
      deleteUploadedImage(item.imageUrl);
    }

    await prisma.gallery.delete({
      where: { id },
    });
    res.json({ message: "Gallery image deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete gallery item" });
  }
});

// --- SPECIALS ---
// Create Special
router.post("/admin/specials", authenticateJWT as any, async (req, res) => {
  try {
    const { title, description, image, price, startDate, endDate, displayDelay, displayDuration, isActive } = req.body;

    if (!title || !description || !image) {
      res.status(400).json({ error: "Title, description, and image are required" });
      return;
    }

    const special = await prisma.special.create({
      data: {
        title,
        description,
        image,
        price: price ? parseFloat(price) : null,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        displayDelay: displayDelay ? parseInt(displayDelay) : 3,
        displayDuration: displayDuration ? parseInt(displayDuration) : 15,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });

    res.status(201).json(special);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to create special" });
  }
});

// Update Special
router.put("/admin/specials/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, image, price, startDate, endDate, displayDelay, displayDuration, isActive } = req.body;

    const data: any = {};
    if (title) data.title = title;
    if (description) data.description = description;
    if (image) data.image = image;
    if (price !== undefined) data.price = price ? parseFloat(price) : null;
    if (startDate !== undefined) data.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) data.endDate = endDate ? new Date(endDate) : null;
    if (displayDelay !== undefined) data.displayDelay = parseInt(displayDelay);
    if (displayDuration !== undefined) data.displayDuration = parseInt(displayDuration);
    if (isActive !== undefined) data.isActive = Boolean(isActive);

    const special = await prisma.special.update({
      where: { id },
      data,
    });

    res.json(special);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update special" });
  }
});

// Delete Special
router.delete("/admin/specials/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the special first to clean up its image
    const special = await prisma.special.findUnique({
      where: { id },
    });

    if (special) {
      deleteUploadedImage(special.image);
    }

    await prisma.special.delete({
      where: { id },
    });
    res.json({ message: "Special deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete special" });
  }
});

// --- TESTIMONIALS ---
// Create Testimonial
router.post("/admin/testimonials", authenticateJWT as any, async (req, res) => {
  try {
    const { name, rating, comment, avatarUrl } = req.body;

    if (!name || !comment) {
      res.status(400).json({ error: "Name and comment are required" });
      return;
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        name,
        rating: rating ? parseInt(rating) : 5,
        comment,
        avatarUrl: avatarUrl || null,
      },
    });

    res.status(201).json(testimonial);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to create review" });
  }
});

// Update Testimonial
router.put("/admin/testimonials/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, rating, comment, avatarUrl } = req.body;

    const data: any = {};
    if (name) data.name = name;
    if (rating !== undefined) data.rating = parseInt(rating);
    if (comment) data.comment = comment;
    if (avatarUrl !== undefined) data.avatarUrl = avatarUrl;

    const testimonial = await prisma.testimonial.update({
      where: { id },
      data,
    });

    res.json(testimonial);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update review" });
  }
});

// Delete Testimonial
router.delete("/admin/testimonials/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find testimonial first to clean up its avatar
    const test = await prisma.testimonial.findUnique({
      where: { id },
    });

    if (test) {
      deleteUploadedImage(test.avatarUrl);
    }

    await prisma.testimonial.delete({
      where: { id },
    });
    res.json({ message: "Review deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete review" });
  }
});

// --- HERO SECTION ---
router.put("/admin/hero", authenticateJWT as any, async (req, res) => {
  try {
    const { title, subtitle, bgImage, btnText, btnLink } = req.body;

    let hero = await prisma.hero.findFirst();

    if (!hero) {
      hero = await prisma.hero.create({
        data: {
          title: title || "FLAME-GRILLED MASTERPIECES",
          subtitle: subtitle || "Taste the true spirit of South African grill.",
          bgImage: bgImage || "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=1600",
          btnText: btnText || "View Menu",
          btnLink: btnLink || "#menu",
        },
      });
    } else {
      hero = await prisma.hero.update({
        where: { id: hero.id },
        data: {
          title: title !== undefined ? title : hero.title,
          subtitle: subtitle !== undefined ? subtitle : hero.subtitle,
          bgImage: bgImage !== undefined ? bgImage : hero.bgImage,
          btnText: btnText !== undefined ? btnText : hero.btnText,
          btnLink: btnLink !== undefined ? btnLink : hero.btnLink,
        },
      });
    }

    res.json(hero);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update hero settings" });
  }
});

// --- WEBSITE SETTINGS ---
router.put("/admin/settings", authenticateJWT as any, async (req, res) => {
  try {
    const { restaurantName, slogan, logoUrl, address, phone, whatsapp, email, instagramUrl, facebookUrl, twitterUrl, googleMapUrl } = req.body;

    let settings = await prisma.websiteSettings.findFirst();

    const data: any = {
      restaurantName,
      slogan,
      logoUrl,
      address,
      phone,
      whatsapp,
      email,
      instagramUrl,
      facebookUrl,
      twitterUrl,
      googleMapUrl,
    };

    // Remove undefined properties
    Object.keys(data).forEach((key) => {
      if (data[key] === undefined) {
        delete data[key];
      }
    });

    if (!settings) {
      settings = await prisma.websiteSettings.create({
        data,
      });
    } else {
      settings = await prisma.websiteSettings.update({
        where: { id: settings.id },
        data,
      });
    }

    res.json(settings);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update website settings" });
  }
});

// --- OPENING HOURS ---
// Add Opening Hour
router.post("/admin/hours", authenticateJWT as any, async (req, res) => {
  try {
    const { dayRange, hours, isClosed } = req.body;
    if (!dayRange || (!hours && !isClosed)) {
      res.status(400).json({ error: "Day range, and either hours or closed status, are required" });
      return;
    }

    const openingHour = await prisma.openingHours.create({
      data: {
        dayRange,
        hours: hours || "Closed",
        isClosed: isClosed !== undefined ? Boolean(isClosed) : false,
      },
    });

    res.status(201).json(openingHour);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to create opening hours" });
  }
});

// Update Opening Hour
router.put("/admin/hours/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    const { dayRange, hours, isClosed } = req.body;

    const data: any = {};
    if (dayRange) data.dayRange = dayRange;
    if (hours !== undefined) data.hours = hours;
    if (isClosed !== undefined) data.isClosed = Boolean(isClosed);

    const openingHour = await prisma.openingHours.update({
      where: { id },
      data,
    });

    res.json(openingHour);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update opening hours" });
  }
});

// Delete Opening Hour
router.delete("/admin/hours/:id", authenticateJWT as any, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.openingHours.delete({
      where: { id },
    });
    res.json({ message: "Opening hours deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete opening hours" });
  }
});

export default router;
