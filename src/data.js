export const quickActions = [
  { label: "Milk", icon: "🥛", category: "Dairy, Bread & Eggs" },
  { label: "Fruits", icon: "🍎", category: "Fruits & Vegetables" },
  { label: "Snacks", icon: "🍪", category: "Munchies" },
  { label: "Vegetables", icon: "🥦", category: "Fruits & Vegetables" },
  { label: "Pharmacy", icon: "💊", category: "Pharmacy & Wellness" },
  { label: "Pet Care", icon: "🐾", category: "Home Essentials" }
];

export const categories = [
  {
    id: "dairy",
    title: "Dairy, Bread & Eggs",
    subtitle: "Morning staples and quick breakfast picks",
    tone: "green"
  },
  {
    id: "produce",
    title: "Fruits & Vegetables",
    subtitle: "Farm fresh produce for daily cooking",
    tone: "orange"
  },
  {
    id: "munchies",
    title: "Munchies",
    subtitle: "Chips, cookies, chocolates and cold drinks",
    tone: "yellow"
  },
  {
    id: "home",
    title: "Home Essentials",
    subtitle: "Cleaning, laundry and household restocks",
    tone: "cream"
  },
  {
    id: "pharmacy",
    title: "Pharmacy & Wellness",
    subtitle: "Everyday healthcare in minutes",
    tone: "green"
  }
];

export const banners = [
  {
    title: "Free delivery",
    detail: "On orders above Rs 199",
    accent: "green"
  },
  {
    title: "Night cravings",
    detail: "Up to 30% off after 9 PM",
    accent: "dark"
  },
  {
    title: "Mega combos",
    detail: "Save more on family snack baskets",
    accent: "orange"
  }
];

export const featuredCollections = [
  { title: "Top picks in 10 minutes", ids: [1, 2, 3, 4] },
  { title: "Cold drinks & quick cravings", ids: [5, 6, 7, 8] },
  { title: "Home refreshers", ids: [9, 10, 11, 12] }
];

export const products = [
  {
    id: 1,
    name: "Amul Taaza Milk",
    size: "500 ml",
    price: 32,
    oldPrice: 36,
    tag: "Fastest seller",
    emoji: "🥛",
    category: "Dairy, Bread & Eggs",
    deliveryTime: "8 min",
    rating: 4.8,
    description: "Fresh toned milk for tea, coffee and your daily breakfast routine."
  },
  {
    id: 2,
    name: "Farm Bananas",
    size: "6 pcs",
    price: 48,
    oldPrice: 55,
    tag: "Fresh arrival",
    emoji: "🍌",
    category: "Fruits & Vegetables",
    deliveryTime: "9 min",
    rating: 4.7,
    description: "Naturally sweet bananas packed for same-day snacking and smoothies."
  },
  {
    id: 3,
    name: "Brown Bread",
    size: "400 g",
    price: 42,
    oldPrice: 48,
    tag: "Breakfast ready",
    emoji: "🍞",
    category: "Dairy, Bread & Eggs",
    deliveryTime: "10 min",
    rating: 4.6,
    description: "Soft whole wheat bread for toast, sandwiches and quick breakfasts."
  },
  {
    id: 4,
    name: "Lay's Magic Masala",
    size: "52 g",
    price: 20,
    oldPrice: 25,
    tag: "Snack break",
    emoji: "🥔",
    category: "Munchies",
    deliveryTime: "10 min",
    rating: 4.8,
    description: "A crunchy masala chips favorite for movie nights and work breaks."
  },
  {
    id: 5,
    name: "Coca-Cola",
    size: "750 ml",
    price: 40,
    oldPrice: 45,
    tag: "Chilled",
    emoji: "🥤",
    category: "Munchies",
    deliveryTime: "9 min",
    rating: 4.5,
    description: "Sparkling cola bottle best served cold with pizza and snacks."
  },
  {
    id: 6,
    name: "Greek Yogurt",
    size: "400 g",
    price: 95,
    oldPrice: 110,
    tag: "High protein",
    emoji: "🥣",
    category: "Dairy, Bread & Eggs",
    deliveryTime: "8 min",
    rating: 4.7,
    description: "Creamy Greek yogurt for parfait bowls, dips or post-workout meals."
  },
  {
    id: 7,
    name: "Chocolate Cookies",
    size: "200 g",
    price: 75,
    oldPrice: 89,
    tag: "Tea-time hit",
    emoji: "🍪",
    category: "Munchies",
    deliveryTime: "10 min",
    rating: 4.6,
    description: "Crunchy chocolate cookies that pair perfectly with evening chai."
  },
  {
    id: 8,
    name: "Salted Peanuts",
    size: "150 g",
    price: 58,
    oldPrice: 70,
    tag: "Party pack",
    emoji: "🥜",
    category: "Munchies",
    deliveryTime: "9 min",
    rating: 4.4,
    description: "Salted roasted peanuts for quick hunger fixes and party bowls."
  },
  {
    id: 9,
    name: "Floor Cleaner",
    size: "1 ltr",
    price: 129,
    oldPrice: 150,
    tag: "Home care",
    emoji: "🧴",
    category: "Home Essentials",
    deliveryTime: "12 min",
    rating: 4.7,
    description: "Fresh fragrance floor cleaner for a daily whole-home clean."
  },
  {
    id: 10,
    name: "Dishwash Liquid",
    size: "750 ml",
    price: 99,
    oldPrice: 120,
    tag: "Kitchen pick",
    emoji: "🍽️",
    category: "Home Essentials",
    deliveryTime: "12 min",
    rating: 4.5,
    description: "Tough-on-grease dishwashing liquid for daily kitchen cleanup."
  },
  {
    id: 11,
    name: "Handwash Refill",
    size: "1 ltr",
    price: 110,
    oldPrice: 130,
    tag: "Family pack",
    emoji: "🫧",
    category: "Home Essentials",
    deliveryTime: "12 min",
    rating: 4.6,
    description: "Gentle refill pouch to keep every sink stocked and ready."
  },
  {
    id: 12,
    name: "Vitamin C Tablets",
    size: "20 tabs",
    price: 180,
    oldPrice: 220,
    tag: "Daily wellness",
    emoji: "💊",
    category: "Pharmacy & Wellness",
    deliveryTime: "14 min",
    rating: 4.8,
    description: "Effervescent immunity support tablets for daily wellness routines."
  }
];

export const orderTimeline = [
  "Order placed",
  "Picker assigned",
  "Packing groceries",
  "Rider on the way"
];

export function getProductById(id) {
  return products.find((product) => product.id === Number(id));
}

export function getProductsByCategory(categoryTitle) {
  return products.filter((product) => product.category === categoryTitle);
}

export function getFeaturedCollectionsFromProducts(productList = products) {
  return featuredCollections.map((collection) => ({
    ...collection,
    items: collection.ids
      .map((id) => productList.find((product) => product.id === id))
      .filter(Boolean)
  }));
}
