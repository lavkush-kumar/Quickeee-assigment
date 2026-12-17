export const products = [
  { id: 1, brand: "NIKE", name: "Air Force 1 '07", category: "Sneakers", price: 7495, mrp: 8995, discount: 17, color: "White / White", tag: "BESTSELLER", image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85" },
  { id: 2, brand: "ADIDAS", name: "Campus 00s", category: "Sneakers", price: 9999, mrp: 11999, discount: 17, color: "Core Black", tag: "TRENDING", image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=85" },
  { id: 3, brand: "NEW BALANCE", name: "574 Core", category: "Sneakers", price: 8499, mrp: 10999, discount: 23, color: "Grey / White", tag: "EVERYDAY", image: "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=900&q=85" },
  { id: 4, brand: "PUMA", name: "Suede Classic XXI", category: "Sneakers", price: 5999, mrp: 7999, discount: 25, color: "Puma Black", tag: "", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85" },
  { id: 5, brand: "CONVERSE", name: "Chuck 70 High", category: "Sneakers", price: 6499, mrp: 7999, discount: 19, color: "Parchment", tag: "", image: "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=900&q=85" },
  { id: 6, brand: "ASICS", name: "GEL-1130", category: "Sneakers", price: 8999, mrp: 10999, discount: 18, color: "Cream / Steel", tag: "NEW DROP", image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=85" },
  { id: 7, brand: "NIKE", name: "Dunk Low Retro", category: "Sneakers", price: 8295, mrp: 9995, discount: 17, color: "Panda", tag: "", image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=85" },
  { id: 8, brand: "VANS", name: "Old Skool", category: "Sneakers", price: 5499, mrp: 6999, discount: 21, color: "Black / White", tag: "", image: "https://images.unsplash.com/photo-1520256862855-398228c41684?auto=format&fit=crop&w=900&q=85" },
  { id: 9, brand: "ADIDAS", name: "Forum Low", category: "Sneakers", price: 7999, mrp: 9999, discount: 20, color: "Cloud White", tag: "", image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=85" },
  { id: 10, brand: "JORDAN", name: "Air Jordan 1 Mid", category: "Sneakers", price: 11495, mrp: 12995, discount: 12, color: "Gym Red", tag: "LIMITED", image: "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=900&q=85" },
  { id: 11, brand: "POLO", name: "Heavyweight Box Tee", category: "Apparel", price: 1499, mrp: 1999, discount: 25, color: "Washed Black", tag: "QUICKEEE EXCLUSIVE", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85" },
  { id: 12, brand: "QUICKEEE", name: "Utility Crossbody", category: "Accessories", price: 1899, mrp: 2499, discount: 24, color: "Graphite", tag: "", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85" }
];

export const coupons = [
  { code: "FIRST200", title: "A little welcome gift", description: "Flat ₹200 off your first order.", min: 1999, type: "flat", value: 200, expiry: "31 Dec 2026" },
  { code: "KICKS15", title: "Fresh pair, fresh deal", description: "15% off up to ₹300.", min: 2999, type: "percent", value: 15, cap: 300, expiry: "31 Dec 2026" },
  { code: "STREET10", title: "Streetwear essentials", description: "10% off your order.", min: 4999, type: "percent", value: 10, cap: 500, expiry: "28 Dec 2026" },
  { code: "SAVE500", title: "Big cart energy", description: "Flat ₹500 off on orders above ₹7,999.", min: 7999, type: "flat", value: 500, expiry: "25 Dec 2026" },
  { code: "RUNCLUB", title: "For the everyday miles", description: "5% off up to ₹250.", min: 1499, type: "percent", value: 5, cap: 250, expiry: "30 Dec 2026" }
];

export const money = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(value);