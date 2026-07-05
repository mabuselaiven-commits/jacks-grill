import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Create Default Admin User
  const existingUser = await prisma.user.findFirst();
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash("Password123", 10);
    await prisma.user.create({
      data: {
        username: "admin",
        email: "admin@jacksgrill.co.za",
        phone: "+27 71 123 4567",
        password: hashedPassword,
      },
    });
    console.log("Default admin user created: admin / Password123");
  } else {
    console.log("Admin user already exists.");
  }

  // 2. Create Website Settings
  const existingSettings = await prisma.websiteSettings.findFirst();
  if (!existingSettings) {
    await prisma.websiteSettings.create({
      data: {
        restaurantName: "Jack's Grill",
        slogan: "Family, Umdeni!",
        logoUrl: "/uploads/logo.jpg",
        address: "6 Staib Street, New Doornfontein, Johannesburg, South Africa",
        phone: "+27 11 123 4567",
        whatsapp: "+27 71 123 4567",
        email: "info@jacksgrill.co.za",
        facebookUrl: "https://facebook.com/jacksgrilldoornfontein",
        instagramUrl: "https://instagram.com/jacksgrill_umdeni",
        twitterUrl: "https://twitter.com/jacksgrill",
        googleMapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3580.2031780517595!2d28.0583711!3d-26.1916327!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1e950e9df44b41a3%3A0x6b4fb43e7bb52362!2s6%20Staib%20St%2C%20Doornfontein%2C%20Johannesburg%2C%202094!5e0!3m2!1sen!2sza!4v1700000000000!5m2!1sen!2sza",
      },
    });
    console.log("Default website settings created.");
  }

  // 3. Create Opening Hours
  const existingHours = await prisma.openingHours.findFirst();
  if (!existingHours) {
    await prisma.openingHours.createMany({
      data: [
        { dayRange: "Monday - Thursday", hours: "10:00 - 21:00", isClosed: false },
        { dayRange: "Friday - Saturday", hours: "10:00 - 22:00", isClosed: false },
        { dayRange: "Sunday & Public Holidays", hours: "11:00 - 20:00", isClosed: false },
      ],
    });
    console.log("Default opening hours created.");
  }

  // 4. Create Hero Section Configuration
  const existingHero = await prisma.hero.findFirst();
  if (!existingHero) {
    await prisma.hero.create({
      data: {
        title: "FLAME-GRILLED MASTERPIECES",
        subtitle: "Taste the true spirit of South African grill. Cooked over open flames with love, passion, and the finest local spices.",
        bgImage: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=1600",
        btnText: "Explore Our Menu",
        btnLink: "#menu",
      },
    });
    console.log("Default hero configuration created.");
  }

  // 5. Create Testimonials (sliding reviews carousel)
  const existingTestimonials = await prisma.testimonial.findFirst();
  if (!existingTestimonials) {
    await prisma.testimonial.createMany({
      data: [
        {
          name: "Sipho Modise",
          rating: 5,
          comment: "Jack's Grill never disappointing! The beef ribs are fall-off-the-bone tender and basted with the best sticky sweet sauce. Absolute value for money!",
        },
        {
          name: "Lerato Dlamini",
          rating: 5,
          comment: "Family, Umdeni indeed! Bringing the kids here is always a treat. The Umdeni Platter is huge, and the quarter chicken is juicy all the way to the bone.",
        },
        {
          name: "Michael van der Merwe",
          rating: 5,
          comment: "Incredible open-flame flavor. I drive all the way from Sandton just for the T-Bone steak and their pap with spicy chakalaka. Outstanding service!",
        },
        {
          name: "Zama Khumalo",
          rating: 5,
          comment: "Best chicken burgers in Johannesburg! Super friendly staff, quick service, and the food is always fresh and hot. Strongly recommended!",
        },
      ],
    });
    console.log("Default testimonials created.");
  }

  // 6. Create Specials
  const existingSpecials = await prisma.special.findFirst();
  if (!existingSpecials) {
    await prisma.special.create({
      data: {
        title: "The Umdeni Sunday Feast!",
        description: "Get a Full Flame-Grilled Chicken, Large Hand-cut Chips, and 4 Fresh Bread Rolls for only R199! Every Sunday at Jack's Grill.",
        image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=800",
        price: 199.00,
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        displayDelay: 3,
        displayDuration: 15,
        isActive: true,
      },
    });
    console.log("Default specials created.");
  }

  // 7. Create Categories and Products
  console.log("Cleaning old products and categories...");
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});

  console.log("Seeding new Jack's Grill menu...");

  // A. MAIN MEALS
  const mainMealsCat = await prisma.category.create({
    data: { name: "Main Meals", slug: "main-meals" },
  });
  await prisma.product.createMany({
    data: [
      {
        name: "Beef Stew",
        description: "Tender, slow-cooked beef stew in rich traditional gravy. Served with a choice of Pap, Rice, or Samp.",
        price: 70.00,
        image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&q=80&w=800",
        categoryId: mainMealsCat.id,
        isFeatured: true,
        sortOrder: 1,
      },
      {
        name: "1/2 Chicken",
        description: "Flame-grilled half chicken, basted in BBQ or Peri-Peri. Served with a choice of Pap, Rice, or Samp.",
        price: 70.00,
        image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&q=80&w=800",
        categoryId: mainMealsCat.id,
        isFeatured: true,
        sortOrder: 2,
      },
      {
        name: "2x Wors",
        description: "Two flame-grilled traditional boerewors sausages. Served with a choice of Pap, Rice, or Samp.",
        price: 70.00,
        image: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&q=80&w=800",
        categoryId: mainMealsCat.id,
        sortOrder: 3,
      },
      {
        name: "Steak",
        description: "Juicy flame-grilled A-grade beef steak. Served with a choice of Pap, Rice, or Samp.",
        price: 80.00,
        image: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&q=80&w=800",
        categoryId: mainMealsCat.id,
        isFeatured: true,
        sortOrder: 4,
      },
      {
        name: "Chicken & Wors",
        description: "Flame-grilled chicken piece paired with boerewors. Served with a choice of Pap, Rice, or Samp.",
        price: 100.00,
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800",
        categoryId: mainMealsCat.id,
        sortOrder: 5,
      },
      {
        name: "Steak & Wors",
        description: "Juicy grilled beef steak paired with a boerewors link. Served with a choice of Pap, Rice, or Samp.",
        price: 110.00,
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=800",
        categoryId: mainMealsCat.id,
        sortOrder: 6,
      },
    ],
  });

  // B. WINGS
  const wingsCat = await prisma.category.create({
    data: { name: "Wings", slug: "wings" },
  });
  await prisma.product.createMany({
    data: [
      {
        name: "4 Full Wings",
        description: "Four succulent flame-grilled BBQ chicken wings. Served with FREE fries.",
        price: 85.00,
        image: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&q=80&w=800",
        categoryId: wingsCat.id,
        isFeatured: true,
        sortOrder: 1,
      },
    ],
  });

  // C. BUNNY CHOWS (KOTA)
  const bunnyChowCat = await prisma.category.create({
    data: { name: "Bunny Chows (Kota)", slug: "bunny-chows-kota" },
  });
  await prisma.product.createMany({
    data: [
      {
        name: "Kasi Kota (Russian + Egg + Garnish)",
        description: "Kasi Kota loaded with Russian sausage, fried egg, cheese, chips, and garnish. Served with cheese and chips.",
        price: 45.00,
        image: "/uploads/kasi_kota_1783284826700.jpg",
        categoryId: bunnyChowCat.id,
        isFeatured: true,
        sortOrder: 1,
      },
      {
        name: "Mince Bunnye (Mince)",
        description: "A quarter loaf of bread filled with delicious savory ground mince, cheese, and chips. Served with cheese and chips.",
        price: 40.00,
        image: "/uploads/mince_bunnye_1783284840624.jpg",
        categoryId: bunnyChowCat.id,
        sortOrder: 2,
      },
    ],
  });

  // D. PLATA (SERVED WITH PAP)
  const plataCat = await prisma.category.create({
    data: { name: "Plata (Served with Pap)", slug: "plata-served-with-pap" },
  });
  await prisma.product.createMany({
    data: [
      {
        name: "Steak, Wings, Wors",
        description: "Delicious flame-grilled combination of juicy steak, BBQ wings, and traditional wors. Served with pap.",
        price: 160.00,
        image: "/uploads/platter_steak_wings_wors_1783284876911.jpg",
        categoryId: plataCat.id,
        isFeatured: true,
        sortOrder: 1,
      },
      {
        name: "Steak, Chicken, Wors",
        description: "Hearty platter featuring grilled beef steak, succulent quarter chicken, and wors. Served with pap.",
        price: 210.00,
        image: "/uploads/platter_steak_chicken_wors_1783284889948.jpg",
        categoryId: plataCat.id,
        sortOrder: 2,
      },
      {
        name: "2 Steak, 2 Chicken, 2 Wors, 2 Wings",
        description: "Massive family feast featuring 2 steaks, 2 quarter chickens, 2 wors links, and 2 wings. Served with pap.",
        price: 510.00,
        image: "/uploads/platter_mega_feast_1783284903472.jpg",
        categoryId: plataCat.id,
        isFeatured: true,
        sortOrder: 3,
      },
    ],
  });

  // E. FRIES (CHIPS)
  const friesCat = await prisma.category.create({
    data: { name: "Fries (Chips)", slug: "fries-chips" },
  });
  await prisma.product.createMany({
    data: [
      {
        name: "Small",
        description: "Freshly prepared portion of golden crispy chips.",
        price: 20.00,
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=800",
        categoryId: friesCat.id,
        sortOrder: 1,
      },
      {
        name: "Large",
        description: "A large portion of golden, crispy, delicious chips.",
        price: 45.00,
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=800",
        categoryId: friesCat.id,
        sortOrder: 2,
      },
    ],
  });

  // F. FRIES COMBOS
  const friesCombosCat = await prisma.category.create({
    data: { name: "Fries Combos", slug: "fries-combos" },
  });
  await prisma.product.createMany({
    data: [
      {
        name: "Chicken + Fries",
        description: "Succulent flame-grilled chicken piece served with golden crispy fries.",
        price: 80.00,
        image: "https://images.unsplash.com/photo-1598515214211-89d3e73ae83b?auto=format&fit=crop&q=80&w=800",
        categoryId: friesCombosCat.id,
        isFeatured: true,
        sortOrder: 1,
      },
      {
        name: "Wings + Fries",
        description: "Crispy grilled wings served with a portion of golden fries.",
        price: 70.00,
        image: "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&q=80&w=800",
        categoryId: friesCombosCat.id,
        sortOrder: 2,
      },
      {
        name: "Wors + Fries",
        description: "Grilled boerewors served with golden-brown crispy chips.",
        price: 65.00,
        image: "/uploads/wors_fries_1783284932905.jpg",
        categoryId: friesCombosCat.id,
        sortOrder: 3,
      },
      {
        name: "Wors Roll + Fries",
        description: "Traditional boerewors roll served in a bun with sweet caramelized onions, plus golden-brown crispy chips.",
        price: 65.00,
        image: "/uploads/wors_roll_fries_1783284943920.jpg",
        categoryId: friesCombosCat.id,
        sortOrder: 4,
      },
    ],
  });

  console.log("Categories and products seeded.");

  // 8. Gallery Seed
  const existingGallery = await prisma.gallery.findFirst();
  if (!existingGallery) {
    await prisma.gallery.createMany({
      data: [
        { imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800", caption: "Our Signature Ribs Sizzling on the Grill" },
        { imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800", caption: "Flame-Grilled Gourmet Burgers" },
        { imageUrl: "https://images.unsplash.com/photo-1598515214211-89d3e73ae83b?auto=format&fit=crop&q=80&w=800", caption: "Golden Quarter Chicken Cooked Over Open Flame" },
        { imageUrl: "https://images.unsplash.com/photo-1514516345957-556ca7d90a29?auto=format&fit=crop&q=80&w=800", caption: "Tender Rosemary & Garlic Lamb Chops" },
        { imageUrl: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=800", caption: "Perfect Family Meals to Share" },
        { imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=800", caption: "Double Cooked Rustic Hand-cut Chips" },
      ],
    });
    console.log("Default gallery items seeded.");
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
