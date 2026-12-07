/**
 * Seeds PlayNest with realistic demo data.
 * Runs automatically on first boot when SEED_DEMO_DATA is not "false".
 * Force a fresh seed with: npm run seed -- --force
 */
const User = require("../models/User");
const Product = require("../models/Product");
const Category = require("../models/Category");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Coupon = require("../models/Coupon");
const CustomerRequirement = require("../models/CustomerRequirement");
const ContactMessage = require("../models/ContactMessage");
const Newsletter = require("../models/Newsletter");
const Review = require("../models/Review");

const categories = [
  { name: "Soft Toys", slug: "soft-toys", tagline: "Huggable friends", icon: "🧸", image: "/images/bear.jpg", color: "#F3E7D7", sortOrder: 1, description: "Cloud-soft companions for bedtime stories and big hugs." },
  { name: "Educational Toys", slug: "educational-toys", tagline: "Learn through play", icon: "🧩", image: "/images/stacker.jpg", color: "#E6EFE4", sortOrder: 2, description: "Thoughtful toys that grow curious minds, one discovery at a time." },
  { name: "Action Figures", slug: "action-figures", tagline: "Heroes & adventures", icon: "🦸", image: "/images/hero-figure.jpg", color: "#DEE7F3", sortOrder: 3, description: "Poseable heroes ready for imaginative, everyday adventures." },
  { name: "Building Blocks", slug: "building-blocks", tagline: "Build big ideas", icon: "🧱", image: "/images/blocks.jpg", color: "#F6E8C9", sortOrder: 4, description: "Open-ended sets that turn little hands into big architects." },
  { name: "Remote Control Cars", slug: "remote-control-cars", tagline: "Adventure awaits", icon: "🏎️", image: "/images/car.jpg", color: "#F4DDDD", sortOrder: 5, description: "Fast, sturdy and endlessly fun rides for young racers." },
  { name: "Baby Toys", slug: "baby-toys", tagline: "Gentle first steps", icon: "🍼", image: "/images/baby-toys.jpg", color: "#EFE8F6", sortOrder: 6, description: "Sensory-first playthings designed with the softest touch." },
  { name: "Outdoor Toys", slug: "outdoor-toys", tagline: "Sunshine & play", icon: "🪁", image: "/images/kite.jpg", color: "#E1F0EC", sortOrder: 7, description: "Fresh-air favourites for parks, gardens and golden evenings." },
  { name: "Musical Toys", slug: "musical-toys", tagline: "Little melodies", icon: "🎵", image: "/images/xylophone.jpg", color: "#F8E9D1", sortOrder: 8, description: "First instruments that make rhythm, joy and confidence sing." },
];

const products = [
  {
    name: "Honey the Classic Teddy Bear",
    category: "soft-toys",
    images: ["/images/bear.jpg", "/images/hero.jpg"],
    price: 1499, discountPrice: 1199, stock: 42, rating: 4.9, numReviews: 126,
    featured: true, bestSeller: true, age: "0+ years",
    short: "A timeless caramel teddy with the softest hug.",
    description: "Honey is the bear every childhood deserves. Hand-finished with ultra-plush caramel fur, a stitched smile and a detachable navy bow, Honey is weighted just enough to sit proudly on a shelf and soft enough for every bedtime cuddle. Machine washable on a gentle cycle.",
    specs: [["Size", "38 cm tall"], ["Material", "OEKO-TEX recycled plush"], ["Filling", "Hypoallergenic fibre"], ["Care", "Gentle machine wash"], ["Age", "0+ years"]],
    tags: ["teddy", "plush", "soft toy", "bear", "gift"],
  },
  {
    name: "Luna the Flopsy Bunny",
    category: "soft-toys",
    images: ["/images/bunny.jpg", "/images/playroom.jpg"],
    price: 999, discountPrice: 799, stock: 56, rating: 4.8, numReviews: 98,
    featured: true, bestSeller: true, age: "0+ years",
    short: "Floppy ears, a velvet nose and endless cuddles.",
    description: "Luna is a cream-white bunny with long flopsy ears and a sage-green bow. Her weighted bottom helps her sit up during tea parties, while the brushed cotton fur stays beautifully soft wash after wash. A gentle first friend for newborns and a favourite for years after.",
    specs: [["Size", "32 cm tall"], ["Material", "Brushed cotton plush"], ["Filling", "Recycled PET fibre"], ["Care", "Gentle machine wash"], ["Age", "0+ years"]],
    tags: ["bunny", "rabbit", "plush", "baby", "gift"],
  },
  {
    name: "Dino the Friendly Plush",
    category: "soft-toys",
    images: ["/images/dino.jpg", "/images/playroom.jpg"],
    price: 899, discountPrice: 699, stock: 34, rating: 4.7, numReviews: 76,
    bestSeller: true, age: "1+ years",
    short: "A not-so-scary dinosaur with a very big heart.",
    description: "Meet Dino, a sage-green plush dinosaur with soft felt spikes and an embroidered smile. Designed for little hands, Dino has no loose parts and a huggable, floppy body that makes him perfect for pretend jungles, car journeys and nap time.",
    specs: [["Size", "30 cm long"], ["Material", "Soft velour"], ["Filling", "Hypoallergenic fibre"], ["Care", "Surface wash"], ["Age", "1+ years"]],
    tags: ["dinosaur", "plush", "soft toy", "green", "kids"],
  },
  {
    name: "Mochi the Sleepy Koala",
    category: "soft-toys",
    images: ["/images/bear.jpg", "/images/hero.jpg"],
    price: 1299, discountPrice: 999, stock: 24, rating: 4.6, numReviews: 54,
    age: "0+ years",
    short: "A snoozy koala made for slow mornings.",
    description: "Mochi is a round, grey koala with velvety ears and a softly weighted body that feels wonderfully calming in small arms. His muted colours and gentle expression make him a lovely nursery companion, baby-shower gift or travel buddy.",
    specs: [["Size", "28 cm tall"], ["Material", "Recycled velour"], ["Weight", "320 g"], ["Care", "Surface wash"], ["Age", "0+ years"]],
    tags: ["koala", "plush", "sleep", "baby", "nursery"],
  },
  {
    name: "Rainbow Wooden Stacker",
    category: "educational-toys",
    images: ["/images/stacker.jpg", "/images/puzzle.jpg"],
    price: 1299, discountPrice: 999, stock: 38, rating: 4.8, numReviews: 112,
    featured: true, bestSeller: true, age: "1+ years",
    short: "Montessori stacking play in a beautiful rainbow.",
    description: "Seven smooth, solid-wood arches in a warm rainbow palette invite stacking, sorting, balancing and open-ended play. Hand-finished with water-based, non-toxic paint and sized for small hands, this is the kind of toy that stays on the shelf for generations.",
    specs: [["Pieces", "7 arches + base"], ["Material", "FSC beech wood"], ["Finish", "Water-based non-toxic paint"], ["Largest piece", "23 cm"], ["Age", "1+ years"]],
    tags: ["montessori", "wooden", "stacker", "rainbow", "educational"],
  },
  {
    name: "Little Learner Alphabet Puzzle",
    category: "educational-toys",
    images: ["/images/puzzle.jpg", "/images/stacker.jpg"],
    price: 799, discountPrice: 649, stock: 45, rating: 4.7, numReviews: 88,
    age: "2+ years",
    short: "Chunky wooden letters for first words and big smiles.",
    description: "Twenty-six chunky alphabet pieces with friendly illustrations underneath each letter. The smooth wooden board and easy-grip pieces help develop pincer grasp, letter recognition and early vocabulary through hands-on play.",
    specs: [["Pieces", "26 letters + board"], ["Material", "FSC pine wood"], ["Board size", "30 x 22 cm"], ["Paint", "Non-toxic water-based"], ["Age", "2+ years"]],
    tags: ["alphabet", "puzzle", "wooden", "letters", "educational"],
  },
  {
    name: "Marble Run Explorer",
    category: "educational-toys",
    images: ["/images/marble-run.jpg", "/images/blocks.jpg"],
    price: 1899, discountPrice: 1599, stock: 18, rating: 4.9, numReviews: 64,
    featured: true, age: "4+ years",
    short: "Build, test and race a marble through your own creation.",
    description: "A 52-piece wooden marble run with colourful tracks, tunnels and glass marbles. Every build is a little physics experiment, encouraging planning, persistence and the pure joy of watching a marble find its way home.",
    specs: [["Pieces", "52 track pieces + 6 marbles"], ["Material", "FSC beech wood"], ["Height", "Up to 60 cm builds"], ["Marbles", "Tempered glass, 16 mm"], ["Age", "4+ years"]],
    tags: ["marble run", "wooden", "stem", "building", "educational"],
  },
  {
    name: "Shape & Sort Wooden Puzzle",
    category: "educational-toys",
    images: ["/images/puzzle.jpg", "/images/stacker.jpg"],
    price: 699, discountPrice: 549, stock: 60, rating: 4.6, numReviews: 73,
    age: "18 months+",
    short: "A first puzzle with satisfying chunky shapes.",
    description: "Little ones match circles, squares, triangles and stars to their wooden slots, building shape recognition, hand-eye coordination and concentration. The extra-thick pieces are easy for toddler hands to grip and impossible to lose under the sofa (almost).",
    specs: [["Pieces", "8 shapes + board"], ["Material", "FSC pine wood"], ["Board size", "28 x 20 cm"], ["Finish", "Non-toxic paint"], ["Age", "18 months+"]],
    tags: ["shapes", "puzzle", "toddler", "wooden", "educational"],
  },
  {
    name: "Play Kitchen Chef Set",
    category: "educational-toys",
    images: ["/images/kitchen.jpg", "/images/playroom.jpg"],
    price: 3499, discountPrice: 2999, stock: 12, rating: 4.8, numReviews: 41,
    featured: true, age: "3+ years",
    short: "A beautiful wooden kitchen for budding little chefs.",
    description: "A compact play kitchen in soft mint and cream, with turning knobs, a pretend hob, an oven door and a little utensil set. Made from sturdy FSC wood and finished with child-safe paint, it invites hours of imaginative cooking, sharing and storytelling.",
    specs: [["Pieces", "Kitchen + 9 accessories"], ["Material", "FSC MDF and beech wood"], ["Size", "68 x 30 x 78 cm"], ["Assembly", "Flat-pack, tools included"], ["Age", "3+ years"]],
    tags: ["play kitchen", "pretend play", "wooden", "chef", "creative"],
  },
  {
    name: "Tiny Doctor Play Kit",
    category: "educational-toys",
    images: ["/images/doctor-kit.jpg", "/images/playroom.jpg"],
    price: 1199, discountPrice: 949, stock: 26, rating: 4.7, numReviews: 59,
    age: "3+ years",
    short: "A vintage-inspired kit for gentle check-ups.",
    description: "A wooden doctor's bag filled with a stethoscope, syringe, thermometer, ointment bottles and a little patient card. Imaginative role play helps children process new experiences and practise kindness, all with the loveliest vintage details.",
    specs: [["Pieces", "12 play pieces + bag"], ["Material", "Beech wood and cotton"], ["Bag size", "22 cm"], ["Finish", "Non-toxic paint"], ["Age", "3+ years"]],
    tags: ["doctor", "pretend play", "wooden", "role play", "gift"],
  },
  {
    name: "Captain Nova Action Figure",
    category: "action-figures",
    images: ["/images/hero-figure.jpg", "/images/playroom.jpg"],
    price: 1199, discountPrice: 899, stock: 30, rating: 4.8, numReviews: 91,
    bestSeller: true, age: "5+ years",
    short: "A poseable hero in midnight navy and gold.",
    description: "Captain Nova stands 18 cm tall with 14 points of articulation, a removable fabric cape and swappable hands for every heroic pose. Built from durable, child-safe ABS with detailed paintwork that collectors will appreciate too.",
    specs: [["Height", "18 cm"], ["Articulation", "14 points"], ["Material", "ABS + fabric cape"], ["Accessories", "2 extra hands, display base"], ["Age", "5+ years"]],
    tags: ["action figure", "superhero", "collector", "poseable"],
  },
  {
    name: "Retro Tin Robot",
    category: "action-figures",
    images: ["/images/robot.jpg", "/images/blocks.jpg"],
    price: 1499, discountPrice: 1249, stock: 20, rating: 4.7, numReviews: 47,
    featured: true, age: "6+ years",
    short: "A wind-up friend with old-school charm.",
    description: "Inspired by the toy robots of the 1950s, this cream, orange and navy tin robot walks with a gentle wind-up wobble and lights up with a warm glow. A joyful desk companion and a lovely gift for design lovers and nostalgic grown-ups.",
    specs: [["Height", "22 cm"], ["Material", "Lithographed tin"], ["Power", "Wind-up + LR44 battery"], ["Finish", "Hand-finished details"], ["Age", "6+ years"]],
    tags: ["robot", "retro", "tin toy", "collector", "gift"],
  },
  {
    name: "Dino Ranger Figure",
    category: "action-figures",
    images: ["/images/dino.jpg", "/images/hero-figure.jpg"],
    price: 599, discountPrice: 449, stock: 50, rating: 4.5, numReviews: 38,
    age: "4+ years",
    short: "A pocket-sized ranger ready for backyard expeditions.",
    description: "A sturdy 12 cm dino ranger with a swivel head, movable arms and a tiny explorer hat. Designed for playground adventures and bath-free dirt patrols, it's the perfect pocket-money hero.",
    specs: [["Height", "12 cm"], ["Articulation", "5 points"], ["Material", "Child-safe ABS"], ["Accessories", "Explorer hat"], ["Age", "4+ years"]],
    tags: ["dinosaur", "action figure", "pocket", "adventure"],
  },
  {
    name: "City Builder 120-Piece Set",
    category: "building-blocks",
    images: ["/images/blocks.jpg", "/images/playroom.jpg"],
    price: 2199, discountPrice: 1799, stock: 25, rating: 4.9, numReviews: 143,
    featured: true, bestSeller: true, age: "4+ years",
    short: "Everything needed to build a little world.",
    description: "One hundred and twenty beech-wood blocks in warm, modern colours: cubes, arches, cylinders, people and tiny windows. Build a city, a castle or a completely new planet, then watch it all tumble down and begin again. Comes in a sturdy cotton storage bag.",
    specs: [["Pieces", "120 blocks + bag"], ["Material", "FSC beech wood"], ["Largest block", "8 x 8 cm"], ["Finish", "Non-toxic water-based paint"], ["Age", "4+ years"]],
    tags: ["blocks", "building", "wooden", "city", "creative"],
  },
  {
    name: "Space Rocket Builder",
    category: "building-blocks",
    images: ["/images/rocket.jpg", "/images/blocks.jpg"],
    price: 999, discountPrice: 799, stock: 36, rating: 4.7, numReviews: 69,
    age: "3+ years",
    short: "Three, two, one... build your own mission.",
    description: "A chunky 34-piece rocket kit that assembles into a bright, freestanding rocket with a friendly astronaut. Pieces are designed for little hands and mix with our other building sets for never-ending space adventures.",
    specs: [["Pieces", "34 pieces"], ["Material", "ABS"], ["Height", "28 cm assembled"], ["Storage", "Mesh bag included"], ["Age", "3+ years"]],
    tags: ["rocket", "space", "building", "blocks", "stem"],
  },
  {
    name: "Castle Blocks Deluxe",
    category: "building-blocks",
    images: ["/images/blocks.jpg", "/images/rocket.jpg"],
    price: 2799, discountPrice: 2399, stock: 14, rating: 4.8, numReviews: 52,
    age: "5+ years",
    short: "A grand wooden castle for storied afternoons.",
    description: "Build a fairytale fortress with towers, archways, drawbridges and a little royal family. The 96 sanded beech pieces are sturdy enough for repeated rebuilding and beautiful enough to leave on display between adventures.",
    specs: [["Pieces", "96 blocks + 4 figures"], ["Material", "FSC beech wood"], ["Tallest tower", "42 cm"], ["Finish", "Non-toxic paint"], ["Age", "5+ years"]],
    tags: ["castle", "blocks", "wooden", "fantasy", "building"],
  },
  {
    name: "Turbo Racer RC Car",
    category: "remote-control-cars",
    images: ["/images/car.jpg", "/images/playroom.jpg"],
    price: 2499, discountPrice: 1999, stock: 22, rating: 4.8, numReviews: 107,
    featured: true, bestSeller: true, age: "6+ years",
    short: "A glossy cherry-red racer with real steering.",
    description: "A 1:16 scale remote control sports car with proportional steering, rubber tyres and a rechargeable battery. The 2.4 GHz controller lets two cars race at once, while the sturdy chassis handles gravel, grass and the occasional dramatic spin.",
    specs: [["Scale", "1:16"], ["Top speed", "18 km/h"], ["Battery", "Rechargeable 4.8V, USB charger"], ["Range", "35 m"], ["Age", "6+ years"]],
    tags: ["rc car", "remote control", "racer", "red", "outdoor"],
  },
  {
    name: "Trail Blazer RC Truck",
    category: "remote-control-cars",
    images: ["/images/car.jpg", "/images/blocks.jpg"],
    price: 1999, discountPrice: 1599, stock: 0, rating: 4.6, numReviews: 44,
    age: "6+ years",
    short: "Big wheels and bigger backyard adventures.",
    description: "A rugged remote control truck with oversized treaded tyres and suspension built for garden trails. Includes a rechargeable battery and a 2.4 GHz remote, with a sturdy roll cage for the bumps along the way.",
    specs: [["Scale", "1:18"], ["Top speed", "14 km/h"], ["Battery", "Rechargeable 3.7V"], ["Range", "30 m"], ["Age", "6+ years"]],
    tags: ["rc truck", "remote control", "outdoor", "off road"],
  },
  {
    name: "Soft Start Baby Gift Set",
    category: "baby-toys",
    images: ["/images/baby-toys.jpg", "/images/playroom.jpg"],
    price: 1699, discountPrice: 1399, stock: 34, rating: 4.9, numReviews: 81,
    featured: true, age: "0+ months",
    short: "A gentle gift set for brand-new adventures.",
    description: "A beautifully boxed set with a cloth rattle, silicone teether, stacking cups and a tiny plush elephant. Every piece is made from baby-safe, food-grade materials and designed to support sensory discovery from the very first weeks.",
    specs: [["Pieces", "5 sensory toys"], ["Materials", "Food-grade silicone, organic cotton"], ["Safety", "BPA & phthalate free"], ["Care", "Dishwasher-safe teether"], ["Age", "0+ months"]],
    tags: ["baby", "gift set", "rattle", "teether", "newborn"],
  },
  {
    name: "Stack & Smile Cups",
    category: "baby-toys",
    images: ["/images/stacking-cups.jpg", "/images/baby-toys.jpg"],
    price: 699, discountPrice: 549, stock: 48, rating: 4.7, numReviews: 62,
    age: "6+ months",
    short: "Stack, nest, splash and start again.",
    description: "Eight soft-touch pastel cups that stack into a tower, nest into a compact set and double as bath toys. Little ones build hand-eye coordination and early size sorting while enjoying the satisfying pop of a tower tumbling down.",
    specs: [["Pieces", "8 cups"], ["Material", "Food-grade silicone"], ["BPA free", "Yes"], ["Bath safe", "Yes"], ["Age", "6+ months"]],
    tags: ["stacking", "baby", "bath toy", "silicone", "pastel"],
  },
  {
    name: "Sensory Rattle Trio",
    category: "baby-toys",
    images: ["/images/baby-toys.jpg", "/images/stacking-cups.jpg"],
    price: 899, discountPrice: 699, stock: 40, rating: 4.6, numReviews: 57,
    age: "3+ months",
    short: "Three gentle sounds for curious little hands.",
    description: "A trio of easy-grip rattles made from smooth beech wood and organic cotton. Each makes a different soft sound to encourage listening, reaching and grasping, without any loud plastic clatter.",
    specs: [["Pieces", "3 rattles"], ["Materials", "Beech wood, organic cotton"], ["Care", "Surface wipe"], ["Safety", "No loose parts"], ["Age", "3+ months"]],
    tags: ["rattle", "sensory", "baby", "wooden", "gift"],
  },
  {
    name: "Rainbow Sky Kite",
    category: "outdoor-toys",
    images: ["/images/kite.jpg", "/images/playroom.jpg"],
    price: 599, discountPrice: 449, stock: 55, rating: 4.7, numReviews: 74,
    age: "5+ years",
    short: "A bright rainbow kite for windy afternoons.",
    description: "A lightweight diamond kite in cheerful rainbow panels with long ribbon tails. Easy to assemble, forgiving in light wind and packed in a reusable carry pouch, it turns a breezy park visit into a proper adventure.",
    specs: [["Size", "110 x 70 cm"], ["Material", "Ripstop polyester"], ["Line", "50 m with handle"], ["Wind", "8-25 km/h"], ["Age", "5+ years"]],
    tags: ["kite", "outdoor", "rainbow", "park", "summer"],
  },
  {
    name: "Junior Balance Bike",
    category: "outdoor-toys",
    images: ["/images/bicycle.jpg", "/images/playroom.jpg"],
    price: 3499, discountPrice: 2899, stock: 16, rating: 4.8, numReviews: 66,
    featured: true, age: "2-5 years",
    short: "The gentlest way to learn two-wheel balance.",
    description: "A mint-green balance bike with a solid wood frame, adjustable seat and puncture-free tyres. Children learn steering and balance first, making the move to a pedal bike feel natural. Tool-free seat and handlebar height adjustment grows with them.",
    specs: [["Seat height", "32-42 cm adjustable"], ["Frame", "FSC birch plywood"], ["Tyres", "Puncture-free EVA"], ["Weight", "3.4 kg"], ["Age", "2-5 years"]],
    tags: ["balance bike", "outdoor", "wooden", "toddler", "ride on"],
  },
  {
    name: "Melody Wooden Xylophone",
    category: "musical-toys",
    images: ["/images/xylophone.jpg", "/images/playroom.jpg"],
    price: 899, discountPrice: 749, stock: 37, rating: 4.8, numReviews: 95,
    bestSeller: true, age: "18 months+",
    short: "A rainbow of first notes and happy noise.",
    description: "Eight precision-tuned wooden keys in a rainbow gradient, with two smooth mallets sized for small hands. The clear, gentle tone is pleasant for grown-ups and irresistible for toddlers discovering rhythm, pitch and cause and effect.",
    specs: [["Keys", "8 tuned wooden keys"], ["Material", "Beech wood + aluminium"], ["Mallets", "2 included"], ["Scale", "C major"], ["Age", "18 months+"]],
    tags: ["xylophone", "musical", "wooden", "rainbow", "instrument"],
  },
  {
    name: "Cloud Cuddle Play Mat",
    category: "baby-toys",
    images: ["/images/playroom.jpg", "/images/baby-toys.jpg"],
    price: 2299, discountPrice: 1899, stock: 19, rating: 4.7, numReviews: 35,
    age: "0+ months",
    short: "A softly padded nest for play and tummy time.",
    description: "A generously padded cloud-shaped play mat in cream bouclé with a non-slip base. It gives babies a comfortable, hygienic space for tummy time and gives parents one less thing to worry about. Machine washable cover.",
    specs: [["Size", "100 x 70 cm"], ["Cover", "Cotton bouclé, removable"], ["Base", "Non-slip silicone dots"], ["Care", "Machine washable cover"], ["Age", "0+ months"]],
    tags: ["play mat", "baby", "tummy time", "nursery", "cloud"],
  },
];

const coupons = [
  { code: "WELCOME10", description: "10% off your first PlayNest order", discountType: "percentage", discountValue: 10, minOrderValue: 0, maxDiscount: 300, usageLimit: 0, days: 180 },
  { code: "PLAY500", description: "Flat ₹500 off orders above ₹2,499", discountType: "fixed", discountValue: 500, minOrderValue: 2499, maxDiscount: 0, usageLimit: 200, days: 90 },
  { code: "TOYJOY15", description: "15% off joyful play, up to ₹500", discountType: "percentage", discountValue: 15, minOrderValue: 1499, maxDiscount: 500, usageLimit: 500, days: 60 },
  { code: "FIRSTBUY", description: "Flat ₹200 off orders above ₹999", discountType: "fixed", discountValue: 200, minOrderValue: 999, maxDiscount: 0, usageLimit: 0, days: 120 },
];

const demoCustomers = [
  { name: "Aarav Sharma", email: "aarav@example.com", phone: "9812345670", city: "Bengaluru", state: "Karnataka", pincode: "560001", line1: "14, Rose Garden Layout, Indiranagar" },
  { name: "Diya Patel", email: "diya@example.com", phone: "9823456781", city: "Ahmedabad", state: "Gujarat", pincode: "380015", line1: "B-302, Sunrise Residency, Satellite" },
  { name: "Kabir Rao", email: "kabir@example.com", phone: "9834567892", city: "Hyderabad", state: "Telangana", pincode: "500081", line1: "Plot 27, Jubilee Hills" },
  { name: "Meera Nair", email: "meera@example.com", phone: "9845678903", city: "Kochi", state: "Kerala", pincode: "682016", line1: "8B, Marine Drive Apartments" },
];

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const ensureCategories = async () => {
  if ((await Category.countDocuments()) > 0) return;
  await Category.insertMany(categories);
  console.log(`  ✓ ${categories.length} categories`);
};

const ensureProducts = async () => {
  if ((await Product.countDocuments()) > 0) return;
  const cats = await Category.find();
  const catMap = Object.fromEntries(cats.map((c) => [c.slug, c._id]));

  const docs = products.map((p, index) => ({
    name: p.name,
    slug: p.name.toLowerCase().replace(/['"]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    sku: `PN-${String(index + 101).padStart(4, "0")}`,
    shortDescription: p.short,
    description: p.description,
    category: catMap[p.category],
    images: p.images,
    price: p.price,
    discountPrice: p.discountPrice,
    finalPrice: p.discountPrice || p.price,
    stock: p.stock,
    specs: p.specs.map(([label, value]) => ({ label, value })),
    ageRange: p.age,
    brand: "PlayNest",
    tags: p.tags,
    rating: p.rating,
    numReviews: p.numReviews,
    isFeatured: Boolean(p.featured),
    isBestSeller: Boolean(p.bestSeller),
    isActive: true,
  }));

  await Product.insertMany(docs);
  console.log(`  ✓ ${docs.length} products`);
};

const ensureUsers = async () => {
  if (!(await User.findOne({ email: "admin@playnest.com" }))) {
    await User.create({
      name: "Aanya Mehta",
      email: "admin@playnest.com",
      phone: "9876543210",
      password: "Admin@12345",
      role: "admin",
      addresses: [
        {
          label: "PlayNest Studio",
          line1: "12, Toy Lane, Koramangala",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560034",
          phone: "9876543210",
          isDefault: true,
        },
      ],
    });
    console.log("  ✓ admin account");
  }

  if ((await User.countDocuments({ role: "customer" })) === 0) {
    for (const c of demoCustomers) {
      await User.create({
        name: c.name,
        email: c.email,
        phone: c.phone,
        password: "Customer@123",
        role: "customer",
        addresses: [
          { label: "Home", line1: c.line1, city: c.city, state: c.state, pincode: c.pincode, phone: c.phone, isDefault: true },
        ],
        createdAt: daysAgo(40 + Math.floor(Math.random() * 260)),
      });
    }
    console.log(`  ✓ ${demoCustomers.length} demo customers`);
  }
};

const ensureCoupons = async () => {
  if ((await Coupon.countDocuments()) > 0) return;
  await Coupon.insertMany(
    coupons.map((c) => ({
      code: c.code,
      description: c.description,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minOrderValue: c.minOrderValue,
      maxDiscount: c.maxDiscount,
      usageLimit: c.usageLimit,
      usedCount: Math.floor(Math.random() * 12),
      expiresAt: daysAgo(-c.days),
      isActive: true,
    }))
  );
  console.log(`  ✓ ${coupons.length} coupons`);
};

const ensureOrders = async () => {
  if ((await Order.countDocuments()) > 0) return;

  const users = await User.find({ role: "customer" }).sort({ createdAt: 1 });
  const allProducts = await Product.find();
  if (users.length === 0 || allProducts.length === 0) return;

  const find = (name) => allProducts.find((p) => p.name === name);
  const plans = [
    { user: 0, days: 148, status: "Delivered", payment: "paid", method: "razorpay", picks: [["Honey the Classic Teddy Bear", 1], ["Rainbow Wooden Stacker", 1]] },
    { user: 1, days: 121, status: "Delivered", payment: "paid", method: "razorpay", picks: [["City Builder 120-Piece Set", 1], ["Melody Wooden Xylophone", 1]] },
    { user: 2, days: 95, status: "Cancelled", payment: "refunded", method: "razorpay", picks: [["Turbo Racer RC Car", 1]] },
    { user: 0, days: 88, status: "Delivered", payment: "paid", method: "cod", picks: [["Luna the Flopsy Bunny", 2], ["Sensory Rattle Trio", 1]] },
    { user: 1, days: 62, status: "Shipped", payment: "paid", method: "razorpay", picks: [["Play Kitchen Chef Set", 1]] },
    { user: 2, days: 47, status: "Delivered", payment: "paid", method: "razorpay", picks: [["Space Rocket Builder", 1], ["Dino the Friendly Plush", 1]] },
    { user: 3, days: 30, status: "Processing", payment: "paid", method: "razorpay", picks: [["Junior Balance Bike", 1]] },
    { user: 0, days: 21, status: "Delivered", payment: "paid", method: "cod", picks: [["Captain Nova Action Figure", 1], ["Shape & Sort Wooden Puzzle", 1]] },
    { user: 1, days: 11, status: "Confirmed", payment: "pending", method: "cod", picks: [["Soft Start Baby Gift Set", 1]] },
    { user: 3, days: 5, status: "Pending", payment: "pending", method: "razorpay", picks: [["Castle Blocks Deluxe", 1]] },
    { user: 0, days: 2, status: "Delivered", payment: "paid", method: "razorpay", picks: [["Marble Run Explorer", 1], ["Melody Wooden Xylophone", 1]] },
    { user: 2, days: 1, status: "Confirmed", payment: "paid", method: "razorpay", picks: [["Retro Tin Robot", 1]] },
  ];

  let sequence = 1001;
  for (const plan of plans) {
    const user = users[plan.user % users.length];
    const items = plan.picks
      .map(([name, quantity]) => {
        const product = find(name);
        if (!product) return null;
        return {
          product: product._id,
          name: product.name,
          image: product.images[0],
          price: product.finalPrice,
          quantity,
        };
      })
      .filter(Boolean);
    if (!items.length) continue;

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingFee = subtotal >= 999 ? 0 : 79;
    const total = subtotal + shippingFee;
    const createdAt = daysAgo(plan.days);

    const order = await Order.create({
      orderNumber: `PN-DEMO-${sequence++}`,
      user: user._id,
      items,
      shippingAddress: {
        fullName: user.name,
        email: user.email,
        phone: user.phone,
        line1: user.addresses[0]?.line1 || "12, PlayNest Lane",
        line2: user.addresses[0]?.line2 || "",
        city: user.addresses[0]?.city || "Bengaluru",
        state: user.addresses[0]?.state || "Karnataka",
        pincode: user.addresses[0]?.pincode || "560001",
      },
      subtotal,
      discount: 0,
      shippingFee,
      total,
      paymentMethod: plan.method,
      paymentStatus: plan.payment,
      orderStatus: plan.status,
      placedAt: createdAt,
      statusHistory: [
        { status: "Pending", note: "Order placed", at: createdAt, by: "customer" },
        ...(plan.status !== "Pending"
          ? [{ status: plan.status, note: "Demo order status", at: createdAt, by: "admin" }]
          : []),
      ],
      createdAt,
    });

    await Order.collection.updateOne(
      { _id: order._id },
      { $set: { createdAt, updatedAt: createdAt, placedAt: createdAt } }
    );

    await Payment.create({
      order: order._id,
      user: user._id,
      provider: plan.method === "cod" ? "cod" : "razorpay",
      amount: total,
      status: plan.payment === "paid" ? "captured" : plan.payment === "refunded" ? "refunded" : "pending",
      method: plan.method === "cod" ? "cod" : "upi",
      razorpayPaymentId: plan.method === "razorpay" && plan.payment === "paid" ? `pay_demo${sequence}` : undefined,
      signatureVerified: plan.payment === "paid",
      createdAt,
    });
  }

  console.log(`  ✓ ${plans.length} demo orders`);
};

const ensureRequirements = async () => {
  if ((await CustomerRequirement.countDocuments()) > 0) return;
  const customers = await User.find({ role: "customer" }).limit(4);
  const pick = (i) => customers[i % customers.length];

  await CustomerRequirement.insertMany([
    {
      user: pick(0)?._id,
      name: "Aarav Sharma",
      email: "aarav@example.com",
      phone: "9812345670",
      requestedProduct: "Custom teddy bear in a school uniform",
      category: "Soft Toys",
      requirements:
        "I would like a 40 cm teddy bear wearing a navy school uniform with the initials A.S. embroidered on the pocket. It is a birthday gift for my daughter and I would love it wrapped.",
      budget: 2500,
      preferredDeliveryDate: daysAgo(-18),
      notes: "Gift wrap with a handwritten note please.",
      status: "New",
      createdAt: daysAgo(2),
    },
    {
      user: pick(1)?._id,
      name: "Diya Patel",
      email: "diya@example.com",
      phone: "9823456781",
      requestedProduct: "Wooden dollhouse with two extra rooms",
      category: "Educational Toys",
      requirements:
        "We already have your wooden dollhouse and would love a custom extension with a nursery and a small garden. Happy to discuss materials and timelines over a call.",
      budget: 6000,
      preferredDeliveryDate: daysAgo(-35),
      status: "Contacted",
      adminNotes: "Called on Tuesday. Sent material swatches over email. Awaiting measurements.",
      createdAt: daysAgo(9),
    },
    {
      name: "Ritu Menon",
      email: "ritu.menon@littleoaks.in",
      phone: "9895012345",
      requestedProduct: "Bulk educational toy kits for a preschool",
      category: "Educational Toys",
      requirements:
        "We run a preschool in Pune and need 30 age-appropriate educational kits for children aged 3-5. Looking for wooden, non-toxic options with a budget of around ₹2,000 per kit. Would appreciate a catalogue and bulk pricing.",
      budget: 60000,
      preferredDeliveryDate: daysAgo(-25),
      status: "In Progress",
      adminNotes: "Shared catalogue v2. Requested GST details for the quotation.",
      source: "contact-form",
      createdAt: daysAgo(4),
    },
    {
      name: "Kabir Rao",
      email: "kabir@example.com",
      phone: "9834567892",
      requestedProduct: "Replacement wheel for Turbo Racer RC Car",
      category: "Remote Control Cars",
      requirements:
        "One of the rear wheels on the Turbo Racer has a small crack. Could you send a replacement wheel and let me know the fitting instructions?",
      budget: 300,
      status: "Completed",
      adminNotes: "Replacement wheel dispatched. Customer confirmed receipt.",
      createdAt: daysAgo(30),
    },
  ]);
  console.log("  ✓ 4 customer requirements");
};

const ensureContactMessages = async () => {
  if ((await ContactMessage.countDocuments()) > 0) return;
  await ContactMessage.insertMany([
    {
      name: "Nisha Verma",
      email: "nisha.verma@example.com",
      phone: "9880011223",
      subject: "Do you ship to Guwahati?",
      message: "Hello! I love the wooden stacker. Could you let me know the delivery time and shipping cost to Guwahati, Assam? Thank you!",
      status: "new",
      createdAt: daysAgo(1),
    },
    {
      name: "Rahul Iyer",
      email: "rahul.iyer@example.com",
      phone: "9900112233",
      subject: "Gift wrapping option",
      message: "Can I add gift wrapping and a personalised note to an order? Ordering the bunny for my niece's first birthday.",
      status: "read",
      createdAt: daysAgo(3),
    },
    {
      name: "Sana Ali",
      email: "sana.ali@example.com",
      phone: "9811223344",
      subject: "Safety certification for the play kitchen",
      message: "Could you share the safety certification details for the Play Kitchen Chef Set? We are buying for a daycare and need the documentation.",
      status: "replied",
      adminNotes: "Email sent with EN71 and BIS certificates.",
      createdAt: daysAgo(12),
    },
  ]);
  console.log("  ✓ 3 contact messages");
};

const ensureNewsletter = async () => {
  if ((await Newsletter.countDocuments()) > 0) return;
  await Newsletter.insertMany(
    ["playful.parent@example.com", "hello@tinytots.in", "kavya@example.com", "arjun.mehta@example.com"].map((email) => ({ email }))
  );
  console.log("  ✓ newsletter subscribers");
};

const seedDatabase = async ({ force = false } = {}) => {
  try {
    if (force) {
      await Promise.all([
        Order.deleteMany({}),
        Payment.deleteMany({}),
        Product.deleteMany({}),
        Category.deleteMany({}),
        Review.deleteMany({}),
        CustomerRequirement.deleteMany({}),
        ContactMessage.deleteMany({}),
        Newsletter.deleteMany({}),
        Coupon.deleteMany({}),
        User.deleteMany({}),
      ]);
      console.log("Database cleared for a fresh seed.");
    }

    const hasData = (await Product.countDocuments()) > 0;
    if (hasData && !force) {
      // Still make sure the admin account exists on existing databases.
      await ensureUsers();
      return;
    }

    console.log("Seeding PlayNest demo data...");
    await ensureUsers();
    await ensureCategories();
    await ensureProducts();
    await ensureCoupons();
    await ensureOrders();
    await ensureRequirements();
    await ensureContactMessages();
    await ensureNewsletter();
    console.log("Demo data ready.");
    console.log("  Admin:    admin@playnest.com / Admin@12345");
    console.log("  Customer: aarav@example.com / Customer@123");
  } catch (err) {
    console.error("Seed error:", err.message);
    if (process.env.NODE_ENV !== "production") console.error(err);
  }
};

module.exports = { seedDatabase };

// Allow `node utils/seed.js --force`
if (require.main === module) {
  require("dotenv").config();
  const { connectDB, disconnectDB } = require("../config/db");
  (async () => {
    await connectDB();
    await seedDatabase({ force: process.argv.includes("--force") });
    await disconnectDB();
    process.exit(0);
  })();
}
