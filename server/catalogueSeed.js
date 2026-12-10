const photo = (id, width = 640) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

export const seedProducts = [
  { id: 'milk', name: 'Amul Taaza Milk', detail: '1 L · Toned milk', category: 'Dairy & Eggs', price: 68, icon: '🥛', image: photo('photo-1563636619-e9143da7973b'), stock: 24, lowStockThreshold: 5 },
  { id: 'curd', name: 'Mother Dairy Curd', detail: '400 g · Classic', category: 'Dairy & Eggs', price: 38, icon: '🥣', image: photo('photo-1488477181946-6428a0291777'), stock: 18, lowStockThreshold: 5 },
  { id: 'bananas', name: 'Robusta Bananas', detail: '6 pcs · Farm fresh', category: 'Fruits', price: 42, icon: '🍌', image: photo('photo-1571771894821-ce9b6c11b08e'), stock: 30, lowStockThreshold: 8 },
  { id: 'apples', name: 'Red Apples', detail: '4 pcs · Shimla', category: 'Fruits', price: 129, icon: '🍎', image: photo('photo-1560806887-1e4cd0b6cbd6'), stock: 16, lowStockThreshold: 4 },
  { id: 'tomatoes', name: 'Fresh Tomatoes', detail: '500 g · Local', category: 'Vegetables', price: 24, icon: '🍅', image: photo('photo-1546094096-0df4bcaaa337'), stock: 26, lowStockThreshold: 6 },
  { id: 'potatoes', name: 'Potatoes', detail: '1 kg · Fresh pick', category: 'Vegetables', price: 32, icon: '🥔', image: photo('photo-1518977676601-b53f82aba655'), stock: 22, lowStockThreshold: 5 },
  { id: 'onions', name: 'Red Onions', detail: '1 kg · Farm fresh', category: 'Vegetables', price: 36, icon: '🧅', image: photo('photo-1508747703725-719777637510'), stock: 20, lowStockThreshold: 5 },
  { id: 'bread', name: 'Harvest Brown Bread', detail: '400 g · Whole wheat', category: 'Bakery', price: 48, icon: '🍞', image: photo('photo-1598373182133-52452f7691ef'), stock: 12, lowStockThreshold: 3 },
  { id: 'eggs', name: 'Farm Fresh Eggs', detail: '6 pcs · Protein rich', category: 'Dairy & Eggs', price: 54, icon: '🥚', image: photo('photo-1506976785307-8732e854ad03'), stock: 14, lowStockThreshold: 4 },
  { id: 'chips', name: "Lay's Classic Chips", detail: '52 g · Family favourite', category: 'Snacks', price: 20, icon: '🥔', image: photo('photo-1566478989037-eec170784d0b'), stock: 34, lowStockThreshold: 8 },
  { id: 'cola', name: 'Coca-Cola', detail: '750 ml · Chilled', category: 'Beverages', price: 40, icon: '🥤', image: photo('photo-1554866585-cd94860890b7'), stock: 28, lowStockThreshold: 6 },
  { id: 'juice', name: 'Real Orange Juice', detail: '1 L · No added colour', category: 'Beverages', price: 112, icon: '🍊', image: photo('photo-1600271886742-f049cd451bba'), stock: 15, lowStockThreshold: 4 },
  { id: 'paneer', name: 'Fresh Paneer', detail: '200 g · Soft & creamy', category: 'Dairy & Eggs', price: 86, icon: '🧀', image: photo('photo-1631452180519-c014fe946bc7'), stock: 10, lowStockThreshold: 3 },
  { id: 'biscuits', name: 'Good Day Cookies', detail: '200 g · Butter cookies', category: 'Snacks', price: 35, icon: '🍪', image: photo('photo-1558961363-fa8fdf82db35'), stock: 24, lowStockThreshold: 5 },
  { id: 'noodles', name: 'Maggi Masala Noodles', detail: 'Pack of 2 · 140 g', category: 'Snacks', price: 28, icon: '🍜', image: photo('photo-1569718212165-3a8278d5f624'), stock: 32, lowStockThreshold: 8 },
  { id: 'rice', name: 'India Gate Basmati Rice', detail: '1 kg · Everyday', category: 'Household Essentials', price: 119, icon: '🍚', image: photo('photo-1586201375761-83865001e31c'), stock: 18, lowStockThreshold: 4 },
  { id: 'atta', name: 'Aashirvaad Atta', detail: '1 kg · Whole wheat', category: 'Household Essentials', price: 58, icon: '🌾', image: photo('photo-1627485937980-221c88ac04f9'), stock: 20, lowStockThreshold: 5 },
  { id: 'butter', name: 'Amul Butter', detail: '100 g · Pasteurised', category: 'Dairy & Eggs', price: 58, icon: '🧈', image: photo('photo-1589985270826-4b7bb135bc9d'), stock: 12, lowStockThreshold: 3 },
  { id: 'mango', name: 'Alphonso Mangoes', detail: '2 pcs · Sweet & juicy', category: 'Fruits', price: 149, icon: '🥭', image: photo('photo-1553279768-865429fa0078'), stock: 10, lowStockThreshold: 3 },
  { id: 'spinach', name: 'Baby Spinach', detail: '200 g · Leafy greens', category: 'Vegetables', price: 32, icon: '🥬', image: photo('photo-1576045057995-568f588f82fb'), stock: 14, lowStockThreshold: 4 },
  { id: 'shampoo', name: 'Dove Daily Shampoo', detail: '180 ml · Nourishing', category: 'Personal Care', price: 149, icon: '🧴', image: photo('photo-1608248543803-ba4f8c70ae0b'), stock: 9, lowStockThreshold: 3 },
  { id: 'soap', name: 'Dove Cream Beauty Bar', detail: 'Pack of 2 · 100 g each', category: 'Personal Care', price: 99, icon: '🧼', image: photo('photo-1600857544200-b2f666a9a2ec'), stock: 16, lowStockThreshold: 4 },
  { id: 'paper', name: 'Softouch Paper Towels', detail: '2 rolls · 2-ply', category: 'Household Essentials', price: 79, icon: '🧻', image: photo('photo-1584556812952-905ffd0c611a'), stock: 13, lowStockThreshold: 3 },
  { id: 'carrots', name: 'Crunchy Carrots', detail: '500 g · Ooty', category: 'Vegetables', price: 34, icon: '🥕', image: photo('photo-1445282768818-728615cc910a'), stock: 19, lowStockThreshold: 5 },
];
