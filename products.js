/* ==========================================================================
   AURELIA JEWELS — STORE CONFIGURATION & PRODUCT CATALOG
   ==========================================================================
   How to customize this file:
   1. SITE_CONFIG.brandName      -> Change your store name everywhere.
   2. SITE_CONFIG.whatsappNumber -> Enter your WhatsApp number with country code,
                                    digits only (no '+' or spaces). Example: '919876543210'
   3. SITE_CONFIG.shipping...    -> Adjust flat shipping fee & free-shipping minimum.
   4. PRODUCTS                   -> Add, edit, or remove jewelry & accessory items.
   ========================================================================== */

const SITE_CONFIG = {
  // --- Brand Identity (Edit here to rename the boutique) ---
  brandName: 'Aurelia',
  brandSub: 'Jewels',
  fullBrandName: 'Aurelia Jewels',
  tagline: 'Timeless Luminescence for Every Chapter',
  announcement: 'Complimentary insured shipping across India on orders above ₹2,999',

  // --- WhatsApp Checkout Number ---
  // Replace with your active WhatsApp Business number: country code + number, digits only.
  // Example for India (+91 98765 43210): '919876543210'
  whatsappNumber: '919876543210',

  // --- Currency & Shipping Rules ---
  currencySymbol: '₹',
  currencyLocale: 'en-IN',
  shippingFlatRate: 199,
  freeShippingThreshold: 2999,

  // --- Contact & Social Links (Used in Footer) ---
  email: 'concierge@aureliajewels.in',
  phoneDisplay: '+91 98765 43210',
  city: 'Mumbai, India',
  social: {
    instagram: 'https://instagram.com',
    pinterest: 'https://pinterest.com',
    facebook: 'https://facebook.com'
  }
};

// Categories displayed on Home Collections & Shop Filters
const CATEGORIES = [
  {
    name: 'Rings',
    image: 'https://images.unsplash.com/photo-1794265473372-ec03c9c8d659?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Necklaces',
    image: 'https://images.unsplash.com/photo-1746458258667-63bf641e4db3?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Earrings',
    image: 'https://images.unsplash.com/photo-1653227908236-36813ab5c30a?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Bracelets',
    image: 'https://images.unsplash.com/photo-1788079962935-56e2bbebaabb?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Watches',
    image: 'https://images.unsplash.com/photo-1763672087522-ab306ef0089d?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Bags & Accessories',
    image: 'https://images.unsplash.com/photo-1773777145747-b5b7356f4e81?auto=format&fit=crop&w=900&q=85'
  }
];

const MATERIALS = ['Gold', 'Silver', 'Rose Gold', 'Pearl'];

/* ==========================================================================
   SAMPLE PRODUCT CATALOG (16 PIECES)
   Required fields: id, name, category, material, price, image, description
   Optional fields for richer UX: images (gallery), materials, sizes, isNew, isBestSeller
   ========================================================================== */
const PRODUCTS = [
  {
    id: 'aur-ring-01',
    name: 'Solstice Signet Band',
    category: 'Rings',
    material: 'Gold',
    price: 3499,
    image: 'https://images.unsplash.com/photo-1587593692659-38c32c496642?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1587593692659-38c32c496642?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1626784215021-2e39ccf971cd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1586104180458-e42615276cda?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Gold', 'Silver', 'Rose Gold'],
    sizes: ['5', '6', '7', '8'],
    isNew: true,
    isBestSeller: true,
    description: 'Hand-finished in 18k gold vermeil over sterling silver, the Solstice Signet Band balances sculpted minimalism with everyday durability. Designed to stack effortlessly or shine solo.'
  },
  {
    id: 'aur-ring-02',
    name: 'Celeste Pavé Solitaire Ring',
    category: 'Rings',
    material: 'Silver',
    price: 4250,
    image: 'https://images.unsplash.com/photo-1586104180458-e42615276cda?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1586104180458-e42615276cda?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1587593692659-38c32c496642?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1626784215021-2e39ccf971cd?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Silver', 'Gold', 'Rose Gold'],
    sizes: ['5', '6', '7', '8'],
    isNew: false,
    isBestSeller: true,
    description: 'Set in rhodium-plated 925 sterling silver with a hand-cut cubic zirconia solitaire and micro-pavé shoulders that catch candlelit brilliance from every angle.'
  },
  {
    id: 'aur-ring-03',
    name: 'Verona Sculpted Twist Ring',
    category: 'Rings',
    material: 'Rose Gold',
    price: 2850,
    image: 'https://images.unsplash.com/photo-1626784215021-2e39ccf971cd?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1626784215021-2e39ccf971cd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1587593692659-38c32c496642?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1586104180458-e42615276cda?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Rose Gold', 'Gold', 'Silver'],
    sizes: ['5', '6', '7', '8'],
    isNew: true,
    isBestSeller: false,
    description: 'Two interlocking ribbons of warm 18k rose gold vermeil curve gracefully around the finger. Hypoallergenic, nickel-free, and mirror-polished by master artisans.'
  },
  {
    id: 'aur-neck-01',
    name: 'Lumière Freshwater Pearl Strand',
    category: 'Necklaces',
    material: 'Pearl',
    price: 5400,
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1653227908236-36813ab5c30a?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Pearl', 'Gold'],
    sizes: ['16"', '18"', '20"'],
    isNew: true,
    isBestSeller: true,
    description: 'Individually hand-knotted baroque freshwater pearls paired with a brushed gold clasp. An heirloom classic reimagined for crisp linen shirts and evening silk alike.'
  },
  {
    id: 'aur-neck-02',
    name: 'Aurelia Layered Medallion Chain',
    category: 'Necklaces',
    material: 'Gold',
    price: 3899,
    image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1770394644046-c875d8c42714?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Gold', 'Rose Gold', 'Silver'],
    sizes: ['16"', '18"', '20"'],
    isNew: false,
    isBestSeller: true,
    description: 'A luminous herringbone snake chain accented with a sun-engraved medallion pendant. Water-resistant PVD gold finish resists tarnishing through humid summers.'
  },
  {
    id: 'aur-neck-03',
    name: 'Seraphina Dewdrop Pendant',
    category: 'Necklaces',
    material: 'Rose Gold',
    price: 2650,
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1586104180458-e42615276cda?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Rose Gold', 'Pearl', 'Silver'],
    sizes: ['16"', '18"'],
    isNew: true,
    isBestSeller: false,
    description: 'Delicate rose gold box chain suspending a luminous teardrop pearl. Subtle enough for daily wear yet refined enough for bridal celebrations.'
  },
  {
    id: 'aur-ear-01',
    name: 'Palazzo Sculpted Hoop Earrings',
    category: 'Earrings',
    material: 'Gold',
    price: 2199,
    image: 'https://images.unsplash.com/photo-1653227908236-36813ab5c30a?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1653227908236-36813ab5c30a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1770394644046-c875d8c42714?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Gold', 'Silver', 'Rose Gold'],
    sizes: ['22 mm', '30 mm'],
    isNew: false,
    isBestSeller: true,
    description: 'Featherlight hollow-core gold hoops engineered for all-day comfort with a secure click-top hinge clasp. Architectural polish meets effortless poise.'
  },
  {
    id: 'aur-ear-02',
    name: 'Nacre Baroque Pearl Drops',
    category: 'Earrings',
    material: 'Pearl',
    price: 2799,
    image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1653227908236-36813ab5c30a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Pearl', 'Gold', 'Silver'],
    sizes: ['One Size'],
    isNew: true,
    isBestSeller: false,
    description: 'Organic natural freshwater pearls suspended from delicate gold-filled huggies. Each pair celebrates subtle variations in iridescence.'
  },
  {
    id: 'aur-ear-03',
    name: 'Luna Sterling Ear Cuffs',
    category: 'Earrings',
    material: 'Silver',
    price: 1650,
    image: 'https://images.unsplash.com/photo-1653227908236-36813ab5c30a?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1653227908236-36813ab5c30a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1586104180458-e42615276cda?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1587593692659-38c32c496642?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Silver', 'Gold'],
    sizes: ['One Size'],
    isNew: false,
    isBestSeller: false,
    description: 'Twin-band sterling silver huggie studs featuring a modern architectural silhouette and tarnish-resistant rhodium finish.'
  },
  {
    id: 'aur-brac-01',
    name: 'Elysia Heritage Link Bracelet',
    category: 'Bracelets',
    material: 'Gold',
    price: 3299,
    image: 'https://images.unsplash.com/photo-1770394644046-c875d8c42714?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1770394644046-c875d8c42714?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1787769499627-5f03e67076cb?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Gold', 'Silver', 'Rose Gold'],
    sizes: ['S (16 cm)', 'M (18 cm)', 'L (20 cm)'],
    isNew: true,
    isBestSeller: true,
    description: 'Interlocking oval paperclip links finished in thick 18k gold plating with an elongated lobster clasp that doubles as a minimalist charm.'
  },
  {
    id: 'aur-brac-02',
    name: 'Riviera Hinged Cuff Bangle',
    category: 'Bracelets',
    material: 'Rose Gold',
    price: 3650,
    image: 'https://images.unsplash.com/photo-1787769499627-5f03e67076cb?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1787769499627-5f03e67076cb?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1770394644046-c875d8c42714?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1626784215021-2e39ccf971cd?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Rose Gold', 'Gold', 'Silver'],
    sizes: ['S (16 cm)', 'M (18 cm)'],
    isNew: false,
    isBestSeller: false,
    description: 'An oval-profile hinged bangle crafted to sit flush against the wrist alongside your favorite timepiece. Features a concealed push-button clasp.'
  },
  {
    id: 'aur-wat-01',
    name: 'Geneva Sovereign Gold Timepiece',
    category: 'Watches',
    material: 'Gold',
    price: 11499,
    image: 'https://images.unsplash.com/photo-1763672087522-ab306ef0089d?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1763672087522-ab306ef0089d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1790699745880-36b39ef57101?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1786052351989-250022a2b6f0?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Gold', 'Silver', 'Rose Gold'],
    sizes: ['34 mm', '38 mm'],
    isNew: true,
    isBestSeller: true,
    description: 'Sapphire-coated mineral crystal, Japanese quartz movement, and a brushed champagne dial encased in 316L stainless steel with PVD gold plating.'
  },
  {
    id: 'aur-wat-02',
    name: 'Milanese Mesh Atelier Watch',
    category: 'Watches',
    material: 'Silver',
    price: 8999,
    image: 'https://images.unsplash.com/photo-1507679622673-989605832e3d?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1507679622673-989605832e3d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1754762547661-65d1c79c27ac?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1790699745880-36b39ef57101?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Silver', 'Gold', 'Pearl'],
    sizes: ['34 mm', '38 mm'],
    isNew: false,
    isBestSeller: false,
    description: 'Ultra-slim 6.5mm case with a mother-of-pearl inspired sunburst dial and breathable woven steel strap with quick-release pins.'
  },
  {
    id: 'aur-bag-01',
    name: 'Montaigne Quilted Chain Bag',
    category: 'Bags & Accessories',
    material: 'Gold',
    price: 7499,
    image: 'https://images.unsplash.com/photo-1773777145747-b5b7356f4e81?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1773777145747-b5b7356f4e81?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1546241183-0ed3f8a4a824?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1590739225287-bd31519780c3?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Gold', 'Silver'],
    sizes: ['One Size'],
    isNew: true,
    isBestSeller: true,
    description: 'Supple diamond-quilted vegan calfskin accented with solid-feeling brushed gold turn-lock hardware and an adjustable convertible shoulder chain.'
  },
  {
    id: 'aur-bag-02',
    name: 'Atelier Structured Leather Tote',
    category: 'Bags & Accessories',
    material: 'Silver',
    price: 8250,
    image: 'https://images.unsplash.com/photo-1546241183-0ed3f8a4a824?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1546241183-0ed3f8a4a824?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1773777145747-b5b7356f4e81?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1590739225287-bd31519780c3?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Silver', 'Gold'],
    sizes: ['One Size'],
    isNew: false,
    isBestSeller: false,
    description: 'Architectural top-handle tote crafted in pebbled leather with suede-lined interior compartments, zippered pocket, and subtle palladium feet.'
  },
  {
    id: 'aur-bag-03',
    name: 'Étoile Pearl & Chain Evening Clutch',
    category: 'Bags & Accessories',
    material: 'Pearl',
    price: 5899,
    image: 'https://images.unsplash.com/photo-1590739225287-bd31519780c3?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1590739225287-bd31519780c3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1773777145747-b5b7356f4e81?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1546241183-0ed3f8a4a824?auto=format&fit=crop&w=900&q=80'
    ],
    materials: ['Pearl', 'Gold', 'Rose Gold'],
    sizes: ['One Size'],
    isNew: true,
    isBestSeller: false,
    description: 'Satin-lined evening clutch embellished with delicate chain detailing and a detachable pearl-accented strap. Spacious enough for your phone and essentials.'
  }
];
