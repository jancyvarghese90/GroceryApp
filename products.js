// FreshCart Grocery Application - Mock Product Database
// This file initializes and manages the grocery items catalog in local storage.

const DEFAULT_PRODUCTS = [
  {
    id: "prod-1",
    name: "Organic Bananas",
    category: "fruits-vegetables",
    categoryLabel: "Fruits & Vegetables",
    price: 1.99,
    unit: "per lb",
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&auto=format&fit=crop&q=80",
    rating: 4.8,
    reviewsCount: 128,
    stock: 45,
    popular: true,
    description: "Premium quality organic bananas grown under sustainable agricultural standards. Rich in potassium, dietary fiber, and vitamin B6. Perfect for a healthy snack or adding to your breakfast smoothies.",
    nutritionalInfo: {
      calories: "89 kcal",
      fat: "0.3g",
      carbs: "22.8g",
      protein: "1.1g",
      fiber: "2.6g"
    }
  },
  {
    id: "prod-2",
    name: "Fresh Strawberries",
    category: "fruits-vegetables",
    categoryLabel: "Fruits & Vegetables",
    price: 3.49,
    unit: "16 oz pack",
    image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600&auto=format&fit=crop&q=80",
    rating: 4.9,
    reviewsCount: 84,
    stock: 25,
    popular: true,
    description: "Sweet, juicy, and freshly picked red strawberries. Packed with vitamin C, antioxidants, and essential nutrients. Great for desserts, breakfast toppings, or snacking straight out of the box.",
    nutritionalInfo: {
      calories: "32 kcal",
      fat: "0.3g",
      carbs: "7.7g",
      protein: "0.7g",
      fiber: "2g"
    }
  },
  {
    id: "prod-3",
    name: "Whole Wheat Bread",
    category: "bakery",
    categoryLabel: "Bakery",
    price: 2.99,
    unit: "20 oz loaf",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
    rating: 4.6,
    reviewsCount: 62,
    stock: 15,
    popular: false,
    description: "Stoneground whole wheat artisanal bread baked fresh daily. Made with 100% whole grain flour, offering a dense texture and nutty flavor. Excellent source of fiber and energy.",
    nutritionalInfo: {
      calories: "69 kcal",
      fat: "0.9g",
      carbs: "12g",
      protein: "3.6g",
      fiber: "1.9g"
    }
  },
  {
    id: "prod-4",
    name: "Organic Milk 1 Gallon",
    category: "dairy",
    categoryLabel: "Dairy",
    price: 4.49,
    unit: "1 gal",
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&auto=format&fit=crop&q=80",
    rating: 4.7,
    reviewsCount: 145,
    stock: 20,
    popular: true,
    description: "Grade A organic pasteurized whole milk, sourced from pasture-raised cows. Homogenized and fortified with Vitamin D3. Rich, creamy taste with no artificial growth hormones or antibiotics.",
    nutritionalInfo: {
      calories: "149 kcal",
      fat: "8g",
      carbs: "12g",
      protein: "8g",
      fiber: "0g"
    }
  },
  {
    id: "prod-5",
    name: "Greek Yogurt Cup",
    category: "dairy",
    categoryLabel: "Dairy",
    price: 1.29,
    unit: "5.3 oz cup",
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&auto=format&fit=crop&q=80",
    rating: 4.5,
    reviewsCount: 93,
    stock: 50,
    popular: false,
    description: "Thick, creamy plain Greek yogurt strained for extra protein density. Active live cultures promote digestive health. Zero added sugars or thickeners.",
    nutritionalInfo: {
      calories: "80 kcal",
      fat: "0g",
      carbs: "6g",
      protein: "15g",
      fiber: "0g"
    }
  },
  {
    id: "prod-6",
    name: "USDA Choice Ribeye Steak",
    category: "meat-seafood",
    categoryLabel: "Meat & Seafood",
    price: 14.99,
    unit: "per lb",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80",
    rating: 4.9,
    reviewsCount: 77,
    stock: 10,
    popular: true,
    description: "Well-marbled USDA Choice beef ribeye steak. Thick cut, tender, and incredibly juicy. Sourced from local pasture-raised cattle. Perfect for pan-searing or grilling to a perfect medium-rare.",
    nutritionalInfo: {
      calories: "291 kcal",
      fat: "22g",
      carbs: "0g",
      protein: "24g",
      fiber: "0g"
    }
  },
  {
    id: "prod-7",
    name: "Wild Caught Atlantic Salmon",
    category: "meat-seafood",
    categoryLabel: "Meat & Seafood",
    price: 12.99,
    unit: "per lb",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&auto=format&fit=crop&q=80",
    rating: 4.8,
    reviewsCount: 59,
    stock: 12,
    popular: true,
    description: "Freshly harvested wild-caught Atlantic salmon fillet. Naturally high in healthy Omega-3 fatty acids, proteins, and vitamins. Features a beautiful pink marbling and rich, clean taste.",
    nutritionalInfo: {
      calories: "206 kcal",
      fat: "12g",
      carbs: "0g",
      protein: "22g",
      fiber: "0g"
    }
  },
  {
    id: "prod-8",
    name: "Organic Pasta Spaghetti",
    category: "pantry",
    categoryLabel: "Pantry",
    price: 1.49,
    unit: "16 oz pack",
    image: "https://images.unsplash.com/photo-1621961404018-81990f017b48?w=600&auto=format&fit=crop&q=80",
    rating: 4.4,
    reviewsCount: 41,
    stock: 60,
    popular: false,
    description: "Traditional Italian pasta made from organic durum wheat semolina. Bronze-die cut for an authentic texture that holds sauces beautifully. High energy source, low fat, non-GMO.",
    nutritionalInfo: {
      calories: "200 kcal",
      fat: "1g",
      carbs: "41g",
      protein: "7g",
      fiber: "2g"
    }
  },
  {
    id: "prod-9",
    name: "Extra Virgin Olive Oil",
    category: "pantry",
    categoryLabel: "Pantry",
    price: 8.99,
    unit: "16.9 oz bottle",
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80",
    rating: 4.8,
    reviewsCount: 88,
    stock: 18,
    popular: true,
    description: "First cold-pressed extra virgin olive oil imported from Mediterranean estates. Delicate fruity aroma with a peppery finish. Ideal for salads, drizzling, sautéing, and baking.",
    nutritionalInfo: {
      calories: "119 kcal",
      fat: "13.5g",
      carbs: "0g",
      protein: "0g",
      fiber: "0g"
    }
  },
  {
    id: "prod-10",
    name: "Dark Roast Coffee Beans",
    category: "beverages",
    categoryLabel: "Beverages",
    price: 9.99,
    unit: "12 oz bag",
    image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80",
    rating: 4.7,
    reviewsCount: 112,
    stock: 22,
    popular: true,
    description: "100% Arabica organic coffee beans sourced from shade-grown estates. Slow-roasted to a dark, rich finish with bold flavor notes of dark chocolate and toasted nuts. High caffeine density.",
    nutritionalInfo: {
      calories: "2 kcal",
      fat: "0g",
      carbs: "0g",
      protein: "0.2g",
      fiber: "0g"
    }
  },
  {
    id: "prod-11",
    name: "Sparkling Water 6-Pack",
    category: "beverages",
    categoryLabel: "Beverages",
    price: 4.99,
    unit: "6 cans",
    image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80",
    rating: 4.3,
    reviewsCount: 53,
    stock: 30,
    popular: false,
    description: "Refreshing zero-calorie, zero-sweetener carbonated sparkling water. Infused with natural fruit essences for a light, clean, sparkling berry twist. A healthy, fizzy alternative to soda.",
    nutritionalInfo: {
      calories: "0 kcal",
      fat: "0g",
      carbs: "0g",
      protein: "0g",
      fiber: "0g"
    }
  },
  {
    id: "prod-12",
    name: "Chocolate Chip Cookies",
    category: "bakery",
    categoryLabel: "Bakery",
    price: 3.99,
    unit: "12 oz box",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&auto=format&fit=crop&q=80",
    rating: 4.6,
    reviewsCount: 91,
    stock: 14,
    popular: false,
    description: "Crispy edges, soft chewy center cookies packed with rich semi-sweet Belgian chocolate chips. Made using real butter and cane sugar. Baked fresh locally with no artificial preservatives.",
    nutritionalInfo: {
      calories: "140 kcal",
      fat: "7g",
      carbs: "19g",
      protein: "2g",
      fiber: "1g"
    }
  }
];

// Initialize database in LocalStorage
function initDatabase() {
  if (!localStorage.getItem("freshcart_products")) {
    localStorage.setItem("freshcart_products", JSON.stringify(DEFAULT_PRODUCTS));
  }
  
  // Set up mock users if they don't exist
  if (!localStorage.getItem("freshcart_users")) {
    const defaultUsers = [
      {
        email: "user@example.com",
        password: "user123", // For mock purposes, plain text or basic hash is fine
        name: "Demo Customer",
        address: "123 Main St, Apartment 4B",
        city: "New York",
        zip: "10001",
        phone: "+1 555-019-2834"
      },
      {
        email: "admin@freshcart.com",
        password: "admin123",
        name: "Store Manager",
        role: "admin"
      }
    ];
    localStorage.setItem("freshcart_users", JSON.stringify(defaultUsers));
  }

  // Set up orders if they don't exist
  if (!localStorage.getItem("freshcart_orders")) {
    localStorage.setItem("freshcart_orders", JSON.stringify([]));
  }
}

// Get all products from storage
function getProductsFromStorage() {
  initDatabase();
  return JSON.parse(localStorage.getItem("freshcart_products"));
}

// Save products list to storage
function saveProductsToStorage(products) {
  localStorage.setItem("freshcart_products", JSON.stringify(products));
}

// Reset products catalog back to default
function resetProductsToDefault() {
  localStorage.setItem("freshcart_products", JSON.stringify(DEFAULT_PRODUCTS));
  return DEFAULT_PRODUCTS;
}
