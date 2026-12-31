export type PageRoute =
  | 'home'
  | 'menu'
  | 'story'
  | 'gallery'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'qr';

export type CategoryId =
  | 'all'
  | 'biryani'
  | 'kebabs'
  | 'curries'
  | 'breads'
  | 'starters'
  | 'desserts'
  | 'drinks';

export type SpiceLevel = 'Mild' | 'Medium' | 'Royal Hot';
export type DietaryType = 'veg' | 'non-veg';

export interface CategoryItem {
  id: CategoryId;
  label: string;
}

export interface DishItem {
  id: string;
  prefix: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  description: string;
  longDescription: string;
  dietary: DietaryType;
  spiceLevel: SpiceLevel;
  prepMinutes: number;
  servingNote: string;
  ingredients: string[];
  pairing: string;
  image: string;
  imageClassName?: string;
  isSignature?: boolean;
  isChefSpecial?: boolean;
  isBestSeller?: boolean;
}

export interface CartEntry {
  key: string;
  dish: DishItem;
  quantity: number;
  spicePreference: SpiceLevel;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: 'dishes' | 'ambience' | 'craft';
  image: string;
  imageClassName?: string;
  spanClass?: string;
}

/** Format numeric amount in Indian Rupees (e.g. ₹495, ₹1,850). */
export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export const IMAGES = {
  heroBg: '/src/assets/images/cravewick_hero_bg_1796477435018.webp',
  heroFeast: '/src/assets/images/hero_mughlai_feast_1796475912065.webp',
  diningHall: '/src/assets/images/cravewick_dining_hall_1796477437457.webp',
  chefPortrait: '/src/assets/images/cravewick_chef_portrait_1796477438084.webp',
  tandoorNaan: '/src/assets/images/cravewick_tandoor_naan_1796477439018.webp',
  royalDessert: '/src/assets/images/cravewick_royal_dessert_1796477439897.webp',
  jeeraChawal: '/src/assets/images/dish_jeera_chawal_1796475913026.webp',
  mughlaiChicken: '/src/assets/images/dish_mughlai_chicken_1796475914083.webp',
  palakPaneer: '/src/assets/images/dish_palak_paneer_1796475917129.webp',
  legacyBiryani: '/src/assets/images/legacy_handi_biryani_1796475917660.webp',
  seekhKebabs: '/src/assets/images/review_seekh_kebabs_1796475918284.webp',
  royalThaliPlate: '/src/assets/images/royal_brass_thali_plate_1796903234204.webp',
  topViewBiryani: '/src/assets/images/topview_awadhi_biryani_bowl_1796903232980.webp',
  topViewMakhani: '/src/assets/images/topview_murgh_makhani_bowl_1796903234786.webp',
  topViewSeekh: '/src/assets/images/topview_seekh_kebab_plate_1796903234327.webp',
  topViewMithai: '/src/assets/images/topview_shahi_mithai_bowl_1796903235529.webp',
  topViewPulao: '/src/assets/images/topview_shahi_pulao_plate_1796906974571.webp',
  cutoutStarAnise: '/src/assets/images/cutout_star_anise_cinnamon.webp',
  cutoutCardamom: '/src/assets/images/cutout_cardamom_cloves.webp',
  cutoutMint: '/src/assets/images/cutout_fresh_mint_coriander.webp',
  cutoutChilli: '/src/assets/images/cutout_red_chilli_saffron.webp',
  cutoutBayMace: '/src/assets/images/cutout_bay_leaf_mace.webp',
  cutoutRosePistachio: '/src/assets/images/cutout_rose_pistachio.webp',
  catRoyalFeast: '/src/assets/images/topview_cat_royal_feast_1797689785139.webp',
  catTandoorTikka: '/src/assets/images/topview_cat_tandoor_tikka_1797689785323.webp',
  catGarlicNaan: '/src/assets/images/topview_cat_garlic_naan_1797689783585.webp',
  catKesarSharbat: '/src/assets/images/topview_cat_kesar_sharbat_1797689786645.webp',
} as const;

export const CATEGORIES: CategoryItem[] = [
  { id: 'all', label: 'All Menu' },
  { id: 'biryani', label: 'Biryani' },
  { id: 'kebabs', label: 'Kebabs' },
  { id: 'curries', label: 'Shahi Curries' },
  { id: 'breads', label: 'Roti & Naan' },
  { id: 'starters', label: 'Tandoor' },
  { id: 'desserts', label: 'Mithai' },
  { id: 'drinks', label: 'Sharbat' },
];

export const DISHES: DishItem[] = [
  {
    id: 'murgh-makhani',
    prefix: 'Murgh',
    name: 'Makhani',
    category: 'curries',
    price: 495,
    originalPrice: 585,
    rating: 4.9,
    reviewCount: 412,
    description: 'Tender tandoori chicken simmered in rich, creamy tomato makhani gravy.',
    longDescription:
      'Clay-oven roasted chicken tikka folded into a velvety Old Delhi reduction of vine-ripened tomatoes, white makkhan butter, kaju paste, roasted kasuri methi, and a swirl of fresh malai.',
    dietary: 'non-veg',
    spiceLevel: 'Mild',
    prepMinutes: 25,
    servingNote: 'Serves 2 · House signature',
    ingredients: ['Tandoori Murgh', 'Desi Tamatar', 'White Makkhan', 'Kasuri Methi', 'Kaju Cream'],
    pairing: 'Lahsooni Butter Naan & Sirka Pyaaz',
    image: IMAGES.topViewMakhani,
    imageClassName: 'object-center scale-[1.03]',
    isSignature: true,
    isChefSpecial: true,
  },
  {
    id: 'mughlai-chicken',
    prefix: 'Kashmiri',
    name: 'Mutton Rogan Josh',
    category: 'curries',
    price: 645,
    originalPrice: 745,
    rating: 4.9,
    reviewCount: 338,
    description: 'Slow-braised royal lamb in aromatic Kashmiri mirch & fennel jus.',
    longDescription:
      'Succulent bone-in goat braised slowly in brass lagan with Kashmiri red chilli, pounded saunf, dry ginger, black cardamom, and saffron-steeped yogurt until fork-tender.',
    dietary: 'non-veg',
    spiceLevel: 'Medium',
    prepMinutes: 30,
    servingNote: 'Serves 2 · Traditional brass lagan',
    ingredients: ['Raan & Nalli', 'Kashmiri Mirch', 'Saunf Powder', 'Badi Elaichi', 'Pampore Kesar'],
    pairing: 'Khamiri Roti or Shahi Jeera Pulao',
    image: IMAGES.mughlaiChicken,
    imageClassName: 'object-center scale-[1.08]',
    isSignature: true,
    isChefSpecial: true,
  },
  {
    id: 'paneer-tikka-masala',
    prefix: 'Shahi',
    name: 'Paneer Tikka Masala',
    category: 'curries',
    price: 445,
    originalPrice: 520,
    rating: 4.8,
    reviewCount: 289,
    description: 'Char-grilled malai paneer cubes in a vibrant spiced onion-tomato masala.',
    longDescription:
      'Fresh house-churned paneer marinated in hung curd, ajwain, and degi mirch, blistered over charcoal embers and folded into a robust bhuna onion-tomato and cashew gravy.',
    dietary: 'veg',
    spiceLevel: 'Medium',
    prepMinutes: 22,
    servingNote: 'Serves 2 · Vegetarian favourite',
    ingredients: ['Malai Paneer', 'Bhuna Pyaaz', 'Degi Mirch', 'Hung Curd', 'Dhaniya'],
    pairing: 'Lachha Paratha & Pudina Raita',
    image: IMAGES.legacyBiryani,
    imageClassName: 'object-[46%_48%] scale-[1.22]',
    isSignature: true,
    isBestSeller: true,
  },
  {
    id: 'shahi-dum-biryani',
    prefix: 'Awadhi',
    name: 'Shahi Dum Biryani',
    category: 'biryani',
    price: 545,
    originalPrice: 645,
    rating: 4.9,
    reviewCount: 468,
    description: 'Slow-cooked saffron murgh biryani sealed in a brass handi with parda.',
    longDescription:
      'Long-grain aged Dehradun basmati layered with spiced chicken, golden birista onions, roasted kaju, kewra water, fresh pudina, and Pampore saffron—dough-sealed and dum-cooked over coal.',
    dietary: 'non-veg',
    spiceLevel: 'Medium',
    prepMinutes: 35,
    servingNote: 'Serves 2 · With Burhani raita & salan',
    ingredients: ['Dehradun Basmati', 'Kesar Milk', 'Birista Pyaaz', 'Kewra Jal', 'Pudina'],
    pairing: 'Burhani Raita & Mirchi Ka Salan',
    image: IMAGES.topViewBiryani,
    imageClassName: 'object-center scale-[1.03]',
    isSignature: true,
    isChefSpecial: true,
  },
  {
    id: 'nizam-seekh-kebab',
    prefix: 'Lucknowi',
    name: 'Seekh Kebab',
    category: 'kebabs',
    price: 485,
    originalPrice: 565,
    rating: 4.8,
    reviewCount: 276,
    description: 'Char-grilled spiced gosht skewers with pudina chutney & laccha pyaaz.',
    longDescription:
      'Hand-minced lamb kneaded with fresh coriander, green chilli, smoked laung, javitri, and roasted jeera, hand-pressed onto iron seekhs and roasted over glowing babool charcoal.',
    dietary: 'non-veg',
    spiceLevel: 'Royal Hot',
    prepMinutes: 20,
    servingNote: '4 Seekhs · Gluten-free',
    ingredients: ['Keema Gosht', 'Smoked Laung', 'Hari Mirch', 'Pudina Chutney', 'Laccha Pyaaz'],
    pairing: 'Roomali Roti & Nimbu',
    image: IMAGES.topViewSeekh,
    imageClassName: 'object-center scale-[1.03]',
    isSignature: true,
    isChefSpecial: true,
  },
  {
    id: 'palak-paneer',
    prefix: 'Lasooni',
    name: 'Palak Paneer',
    category: 'curries',
    price: 395,
    originalPrice: 465,
    rating: 4.7,
    reviewCount: 229,
    description: 'Soft house paneer in velvet baby spinach tempered with burnt garlic.',
    longDescription:
      'Golden pan-seared malai paneer folded into blanched winter palak purée finished with a sizzling desi ghee tadka of golden lahsoon, whole red chilli, and kasuri methi.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 20,
    servingNote: 'Serves 2 · Gluten-free',
    ingredients: ['Malai Paneer', 'Baby Palak', 'Tadka Lahsoon', 'Kasuri Methi', 'Desi Ghee'],
    pairing: 'Shahi Jeera Pulao or Tandoori Roti',
    image: IMAGES.palakPaneer,
    imageClassName: 'object-center scale-[1.05]',
    isSignature: true,
  },
  {
    id: 'jeera-chawal',
    prefix: 'Shahi',
    name: 'Jeera Pulao',
    category: 'biryani',
    price: 245,
    originalPrice: 295,
    rating: 4.6,
    reviewCount: 184,
    description: 'Fragrant aged basmati tempered with wild shahi jeera and desi ghee.',
    longDescription:
      'Fluffy long-grain Himalayan basmati gently steamed with pure A2 cow ghee, cracked wild cumin seeds, hari elaichi, tej patta, and finely chopped coriander leaves.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 15,
    servingNote: 'Serves 1–2 · Gluten-free',
    ingredients: ['Aged Basmati', 'Shahi Jeera', 'Desi Ghee', 'Tej Patta', 'Hari Elaichi'],
    pairing: 'Murgh Makhani or Dal Cravewick',
    image: IMAGES.topViewPulao,
    imageClassName: 'object-center scale-[1.06]',
  },
  {
    id: 'garlic-butter-naan',
    prefix: 'Lahsooni',
    name: 'Butter Naan',
    category: 'breads',
    price: 115,
    originalPrice: 145,
    rating: 4.8,
    reviewCount: 510,
    description: 'Tandoor-blistered flatbread brushed with roasted garlic & makkhan.',
    longDescription:
      'Naturally leavened dahi dough slapped onto blazing clay tandoor walls until crisp-blistered and pillowy, finished generously with melted desi ghee, chopped garlic, and dhaniya.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 10,
    servingNote: '2 Warm Pieces',
    ingredients: ['Maida & Dahi', 'Roasted Lahsoon', 'Desi Ghee', 'Coriander', 'Kalonji'],
    pairing: 'Any Shahi Curry',
    image: IMAGES.catGarlicNaan,
    imageClassName: 'object-center scale-[1.06]',
    isBestSeller: true,
  },
  {
    id: 'angara-kebab-platter',
    prefix: 'Angara',
    name: 'Tandoori Platter',
    category: 'starters',
    price: 695,
    originalPrice: 825,
    rating: 4.8,
    reviewCount: 196,
    description: 'Smoky charcoal skewer assortment with charred nimbu & green chutney.',
    longDescription:
      'A royal starter thaal uniting Lucknowi seekh kebabs, smoky murgh angara tikka, pickled sirka pyaaz, stone-ground pudina-dhaniya chutney, and chaat-masala lemon halves.',
    dietary: 'non-veg',
    spiceLevel: 'Royal Hot',
    prepMinutes: 24,
    servingNote: 'Serves 3 · Ideal for sharing',
    ingredients: ['Seekh Kebab', 'Murgh Tikka', 'Chaat Masala', 'Pudina Chutney', 'Sirka Pyaaz'],
    pairing: 'Pampore Kesar Lassi',
    image: IMAGES.catTandoorTikka,
    imageClassName: 'object-center scale-[1.05]',
  },
  {
    id: 'shahi-gulab-jamun',
    prefix: 'Kesar',
    name: 'Gulab Jamun',
    category: 'desserts',
    price: 225,
    originalPrice: 275,
    rating: 4.9,
    reviewCount: 294,
    description: 'Warm khoya dumplings steeped in rose-elaichi & kesar chashni.',
    longDescription:
      'Hand-rolled khoya and chenna dumplings fried gently in desi ghee until deep amber, soaked in warm Kannauj rose-water and saffron syrup, crowned with crushed pista and chandi warq.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 12,
    servingNote: '3 Warm Pieces',
    ingredients: ['Fresh Khoya', 'Kannauj Rose', 'Pampore Kesar', 'Pista', 'Chandi Warq'],
    pairing: 'Adrak Elaichi Masala Chai',
    image: IMAGES.topViewMithai,
    imageClassName: 'object-center scale-[1.03]',
    isChefSpecial: true,
  },
  {
    id: 'shahi-kheer',
    prefix: 'Zafrani',
    name: 'Badam Kheer',
    category: 'desserts',
    price: 245,
    originalPrice: 295,
    rating: 4.9,
    reviewCount: 248,
    description: 'Chilled slow-reduced saffron rice kheer with slivered pista & badam.',
    longDescription:
      'Full-cream milk reduced for three hours over low flame with fragrant gobindobhog rice, green elaichi pods, roasted Mamra almonds, pistachios, and dried rose petals.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 10,
    servingNote: 'Served chilled in kulhad / brass katori',
    ingredients: ['Reduced Milk', 'Basmati', 'Hari Elaichi', 'Mamra Badam', 'Pista'],
    pairing: 'Perfect after Royal Hot Kebabs',
    image: IMAGES.royalDessert,
    imageClassName: 'object-[76%_56%] scale-[1.8]',
  },
  {
    id: 'kesar-badam-lassi',
    prefix: 'Pampore',
    name: 'Kesar Lassi',
    category: 'drinks',
    price: 195,
    originalPrice: 235,
    rating: 4.8,
    reviewCount: 214,
    description: 'Thick hand-churned malai dahi lassi infused with saffron & almonds.',
    longDescription:
      'Matka-set house curd churned with wooden madhani, steeped Kashmiri saffron strands, crushed Mamra almonds, khandsari sugar, and a pinch of fragrant green cardamom.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 8,
    servingNote: 'Chilled 350ml Brass Tumbler',
    ingredients: ['Matka Dahi', 'Pampore Kesar', 'Badam', 'Elaichi', 'Rose Petals'],
    pairing: 'Awadhi Shahi Dum Biryani',
    image: IMAGES.catKesarSharbat,
    imageClassName: 'object-center scale-[1.15]',
  },
  {
    id: 'chilli-cheese-naan',
    prefix: 'Assorted',
    name: 'Tandoori Roti Basket',
    category: 'breads',
    price: 295,
    originalPrice: 355,
    rating: 4.8,
    reviewCount: 162,
    description: 'Four warm breads — butter naan, lahsooni naan, lachha & missi roti.',
    longDescription:
      'Our curated tandoor tokri pairing classic butter naan, roasted garlic coriander naan, flaky pudina lachha paratha, and spiced besan missi roti straight from the clay oven.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 14,
    servingNote: 'Serves 3–4 · 4 Fresh Breads',
    ingredients: ['Butter Naan', 'Lahsooni Naan', 'Lachha Paratha', 'Missi Roti', 'Desi Ghee'],
    pairing: 'Murgh Makhani & Mutton Rogan Josh',
    image: IMAGES.tandoorNaan,
    imageClassName: 'object-[55%_55%] scale-[1.12]',
  },
  {
    id: 'hara-bhara-kebab',
    prefix: 'Shahi',
    name: 'Hara Bhara Kebab',
    category: 'starters',
    price: 345,
    originalPrice: 410,
    rating: 4.8,
    reviewCount: 192,
    description: 'Crisp spinach, green pea & malai paneer medallions crowned with kaju.',
    longDescription:
      'Blanched winter palak, sweet tender matar, crumbled house paneer, and roasted chana dal spiced with amchur and ginger, pan-seared in pure desi ghee and crowned with toasted cashews.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 16,
    servingNote: '6 Pieces · Pure Vegetarian',
    ingredients: ['Baby Palak', 'Green Peas', 'Malai Paneer', 'Roasted Kaju', 'Amchur'],
    pairing: 'Pampore Kesar Lassi & Pudina Chutney',
    image: IMAGES.palakPaneer,
    imageClassName: 'object-center scale-[1.08]',
    isBestSeller: true,
  },
  {
    id: 'paneer-angara-tikka',
    prefix: 'Zafrani',
    name: 'Paneer Tikka',
    category: 'kebabs',
    price: 395,
    originalPrice: 465,
    rating: 4.9,
    reviewCount: 238,
    description: 'Saffron-yogurt marinated malai paneer blistered on live charcoal.',
    longDescription:
      'Thick hand-cut slabs of house paneer steeped in saffron hung curd, roasted ajwain, yellow chilli, and mustard oil, skewered with charred bell peppers and finished with chaat masala.',
    dietary: 'veg',
    spiceLevel: 'Medium',
    prepMinutes: 18,
    servingNote: '6 Skewers · Pure Vegetarian',
    ingredients: ['Malai Paneer', 'Hung Curd', 'Pampore Kesar', 'Ajwain', 'Mustard Oil'],
    pairing: 'Roomali Roti & Laccha Pyaaz',
    image: IMAGES.legacyBiryani,
    imageClassName: 'object-[52%_42%] scale-[1.28]',
    isChefSpecial: true,
  },
  {
    id: 'murgh-malai-tikka',
    prefix: 'Mughlai',
    name: 'Murgh Malai Tikka',
    category: 'kebabs',
    price: 465,
    originalPrice: 545,
    rating: 4.9,
    reviewCount: 304,
    description: 'Velvety cardamom-cream chicken morsels roasted gently in clay tandoor.',
    longDescription:
      'Succulent boneless chicken marinated overnight in aged cream cheese, white pepper, green elaichi, kaju paste, and fresh malai—blistered delicately over mellow babool embers.',
    dietary: 'non-veg',
    spiceLevel: 'Mild',
    prepMinutes: 20,
    servingNote: '6 Pieces · Gluten-free',
    ingredients: ['Chicken Thigh', 'Fresh Malai', 'Kaju Paste', 'Hari Elaichi', 'White Pepper'],
    pairing: 'Lahsooni Butter Naan & Mint Chutney',
    image: IMAGES.topViewSeekh,
    imageClassName: 'object-[68%_50%] scale-[1.24]',
    isBestSeller: true,
  },
  {
    id: 'dal-cravewick',
    prefix: '24-Hr',
    name: 'Dal Cravewick',
    category: 'curries',
    price: 375,
    originalPrice: 445,
    rating: 4.9,
    reviewCount: 486,
    description: 'Whole black urad simmered overnight on embers with white makkhan.',
    longDescription:
      'Our flagship black urad dal slow-simmered for 24 hours over dying tandoor coals with heirloom tomato purée, ginger juliennes, kasuri methi, and finished with hand-churned white butter.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 18,
    servingNote: 'Serves 2 · Pure Vegetarian Signature',
    ingredients: ['Kali Urad Dal', 'White Makkhan', 'Desi Tamatar', 'Adrak', 'Kasuri Methi'],
    pairing: 'Lachha Paratha or Shahi Jeera Pulao',
    image: IMAGES.topViewMakhani,
    imageClassName: 'object-center scale-[1.12]',
    isChefSpecial: true,
    isBestSeller: true,
  },
  {
    id: 'malai-kofta',
    prefix: 'Shahi',
    name: 'Badam Malai Kofta',
    category: 'curries',
    price: 425,
    originalPrice: 495,
    rating: 4.8,
    reviewCount: 218,
    description: 'Pistachio-stuffed khoya paneer dumplings in ivory saffron-kaju gravy.',
    longDescription:
      'Melt-in-mouth paneer and khoya dumplings filled with roasted pistachio, kishmish, and cardamom, gently poached in a silky Nawabi reduction of blanched almonds, cashews, and saffron.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 24,
    servingNote: 'Serves 2 · Pure Vegetarian',
    ingredients: ['Khoya & Paneer', 'Mamra Badam', 'Pista', 'Pampore Kesar', 'Kewra'],
    pairing: 'Assorted Tandoori Roti Basket',
    image: IMAGES.mughlaiChicken,
    imageClassName: 'object-center scale-[1.16]',
  },
  {
    id: 'nalli-nihari',
    prefix: 'Purani Dilli',
    name: 'Nalli Nihari',
    category: 'curries',
    price: 685,
    originalPrice: 795,
    rating: 4.9,
    reviewCount: 264,
    description: 'Overnight slow-braised lamb shank in aromatic potli masala marrow jus.',
    longDescription:
      'Whole bone-in lamb shanks braised patiently in sealed copper degs with a secret 22-spice potli masala, pipli, rose petals, and brown onions—garnished with ginger, green chilli, and lime.',
    dietary: 'non-veg',
    spiceLevel: 'Royal Hot',
    prepMinutes: 28,
    servingNote: 'Serves 2 · Limited Nightly Batch',
    ingredients: ['Lamb Nalli', 'Potli Masala', 'Pipli Pepper', 'Birista', 'Adrak Juliennes'],
    pairing: 'Khamiri Roti or Lahsooni Butter Naan',
    image: IMAGES.mughlaiChicken,
    imageClassName: 'object-center scale-[1.1]',
    isChefSpecial: true,
  },
  {
    id: 'subz-dum-biryani',
    prefix: 'Subz',
    name: 'Zafrani Dum Biryani',
    category: 'biryani',
    price: 445,
    originalPrice: 525,
    rating: 4.8,
    reviewCount: 256,
    description: 'Seasonal garden vegetables & paneer dum-cooked with saffron basmati.',
    longDescription:
      'Heirloom vegetables, seared paneer cubes, caramelized onions, and toasted cashews layered between fragrant Dehradun basmati steeped in saffron milk and fresh mint, sealed with wheat parda.',
    dietary: 'veg',
    spiceLevel: 'Medium',
    prepMinutes: 28,
    servingNote: 'Serves 2 · Pure Veg · With Burhani Raita',
    ingredients: ['Aged Basmati', 'Seasonal Subz', 'Malai Paneer', 'Kesar Milk', 'Pudina'],
    pairing: 'Burhani Raita & Dal Cravewick',
    image: IMAGES.topViewBiryani,
    imageClassName: 'object-center scale-[1.08]',
  },
  {
    id: 'shahi-tukda',
    prefix: 'Purani Dilli',
    name: 'Shahi Tukda',
    category: 'desserts',
    price: 265,
    originalPrice: 315,
    rating: 4.9,
    reviewCount: 274,
    description: 'Ghee-toasted brioche drenched in saffron rabri, pista & rose petals.',
    longDescription:
      'Crisp golden brioche steeped in cardamom-rose sugar syrup, generously blanketed in thick slow-reduced kesar rabri, roasted Iranian pistachios, almonds, and edible silver leaf.',
    dietary: 'veg',
    spiceLevel: 'Mild',
    prepMinutes: 12,
    servingNote: 'Serves 2 · Served Warm',
    ingredients: ['Artisan Brioche', 'Kesar Rabri', 'Desi Ghee', 'Pista', 'Chandi Warq'],
    pairing: 'Kahwa or Masala Chai',
    image: IMAGES.topViewMithai,
    imageClassName: 'object-center scale-[1.06]',
    isChefSpecial: true,
  },
];

export const HERITAGE_STATS = [
  { id: 'year', value: 1984, suffix: '', label: 'Purani Dilli Recipes Since' },
  { id: 'spices', value: 38, suffix: '+', label: 'Single-Origin Indian Spices' },
  { id: 'hours', value: 14, suffix: 'h', label: 'Slow Dum Reduction' },
  { id: 'rating', value: 4.9, suffix: '★', label: 'Average Guest Rating', decimals: 1 },
];

export const LEGACY_FEATURES = [
  {
    id: 'origins',
    icon: 'crown' as const,
    title: 'Shahi Virasat',
    description: 'Recipes inspired by the royal dastarkhwans of Delhi & Awadh.',
  },
  {
    id: 'aromatic',
    icon: 'leaf' as const,
    title: 'Hand-Pounded Masalas',
    description: 'Whole spices roasted in cast iron and ground fresh before service.',
  },
  {
    id: 'favourites',
    icon: 'chef' as const,
    title: 'Timeless Khansama Craft',
    description: 'Sealed brass handi cooking loved across generations of guests.',
  },
];

export const TASTING_COURSES = [
  {
    course: '01. Aaghaaz',
    title: 'Badam Zafrani Shorba & Warm Khamiri Roti',
    note: 'Infused with Idukki green elaichi and Tellicherry black pepper.',
  },
  {
    course: '02. Sigri',
    title: 'Lucknowi Gosht Seekh & Pudina Chutney',
    note: 'Roasted over live babool charcoal with sirka pyaaz.',
  },
  {
    course: '03. Dastarkhwan',
    title: 'Handi Awadhi Dum Biryani & Murgh Makhani',
    note: 'Parda cracked tableside to release pure Pampore saffron steam.',
  },
  {
    course: '04. Meetha',
    title: 'Garam Kesar Gulab Jamun & Zafrani Badam Kheer',
    note: 'Finished with Kannauj rose petals, pista, and chandi warq.',
  },
];

export const STORY_ERAS = [
  {
    year: '1984',
    title: 'The Chandni Chowk Spice Ledger',
    body: 'Chef Vikramjit Singh’s grandfather records thirty-eight hand-ground masala blends and copper-pot dum ratios from the historic lanes of Purani Dilli.',
  },
  {
    year: '1998',
    title: 'Revival of the Sealed Brass Handi',
    body: 'Returning to traditional clay tandoors and atta-sealed hammered brass degs, replacing rushed shortcuts with slow fourteen-hour bone and kesar reductions.',
  },
  {
    year: '2014',
    title: 'Mehfil & Candlewick Evenings',
    body: 'An intimate New Delhi supper club lit purely by brass taper candles pairs live acoustic sitar with four-course royal Mughlai tasting menus.',
  },
  {
    year: '2026',
    title: 'Cravewick Flagship, New Delhi',
    body: 'Today in Hauz Khas, Cravewick unites royal courtyard craftsmanship with warm Indian mehmaan-nawazi under carved teak arches and golden flame.',
  },
];

export const SPICE_VAULT = [
  {
    name: 'Pampore Kesar',
    origin: 'Kashmir Valley',
    note: 'Hand-harvested crimson saffron threads steeped in warm milk for luminous aroma.',
  },
  {
    name: 'Hari Elaichi',
    origin: 'Idukki Hills, Kerala',
    note: 'Cold-crushed whole green cardamom pods lending floral lift to biryanis and kheer.',
  },
  {
    name: 'Laung & Javitri',
    origin: 'Malabar Coast',
    note: 'Slow-toasted on cast iron to anchor our deep Rogan Josh and seekh rubs.',
  },
  {
    name: 'Shahi Kala Jeera',
    origin: 'Himachal Foothills',
    note: 'Earthy, delicate wild cumin cracked in hot A2 desi ghee before every service.',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-hero',
    title: 'The Candlelit Dastarkhwan',
    caption: 'Evening service at Cravewick with steaming brass handi biryani and glowing taper candles.',
    category: 'ambience',
    image: IMAGES.heroBg,
    spanClass: 'md:col-span-2',
  },
  {
    id: 'g-chef',
    title: 'Chef Vikramjit Singh',
    caption: 'Finishing a freshly unsealed handi with Pampore kesar and fresh dhaniya.',
    category: 'craft',
    image: IMAGES.chefPortrait,
  },
  {
    id: 'g-hall',
    title: 'Hauz Khas Teak Archway Hall',
    caption: 'Intimate burgundy velvet booths lit by hammered Moradabad brass lanterns.',
    category: 'ambience',
    image: IMAGES.diningHall,
    spanClass: 'md:col-span-2',
  },
  {
    id: 'g-kebab',
    title: 'Lucknowi Seekh Kebabs',
    caption: 'Charcoal-grilled lamb skewers plated with crisp laccha pyaaz and mint chutney.',
    category: 'dishes',
    image: IMAGES.topViewSeekh,
  },
  {
    id: 'g-naan',
    title: 'Blistered Lahsooni Butter Naan',
    caption: 'Pulled straight from the blazing clay tandoor and brushed with garlic ghee.',
    category: 'dishes',
    image: IMAGES.tandoorNaan,
  },
  {
    id: 'g-dessert',
    title: 'Shahi Mithai Duo',
    caption: 'Warm kesar gulab jamun paired with saffron rabri and shahi tukda.',
    category: 'dishes',
    image: IMAGES.topViewMithai,
  },
  {
    id: 'g-feast',
    title: 'Awadhi Saffron Dum Biryani',
    caption: 'Top-view royal handi basmati garnished with birista, kaju, and ruby pomegranate.',
    category: 'craft',
    image: IMAGES.topViewBiryani,
  },
  {
    id: 'g-chicken',
    title: 'Old Delhi Murgh Makhani',
    caption: 'Velvety tomato-makkhan gravy crowned with cream swirl and roasted kasuri methi.',
    category: 'dishes',
    image: IMAGES.topViewMakhani,
  },
  {
    id: 'g-paneer',
    title: 'Lasooni Palak Paneer',
    caption: 'Pan-seared malai paneer nestled in garlic-tempered winter spinach gravy.',
    category: 'dishes',
    image: IMAGES.palakPaneer,
  },
];
