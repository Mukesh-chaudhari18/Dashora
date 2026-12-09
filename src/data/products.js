export const categories = [
  { name: 'Fruits', icon: '🍊', tone: 'peach' },
  { name: 'Vegetables', icon: '🥑', tone: 'mint' },
  { name: 'Dairy & Eggs', icon: '🥛', tone: 'blue' },
  { name: 'Snacks', icon: '🍿', tone: 'yellow' },
  { name: 'Beverages', icon: '🧃', tone: 'pink' },
  { name: 'Bakery', icon: '🥐', tone: 'sand' },
  { name: 'Personal Care', icon: '🧴', tone: 'lavender' },
  { name: 'Household Essentials', icon: '🧻', tone: 'mint' },
];

const photo = (id, width = 640) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

export const products = [
  { id: 'milk', name: 'Amul Taaza Milk', detail: '1 L · Toned milk', category: 'Dairy & Eggs', price: 68, mrp: 72, icon: '🥛', image: photo('photo-1563636619-e9143da7973b') },
  { id: 'curd', name: 'Mother Dairy Curd', detail: '400 g · Classic', category: 'Dairy & Eggs', price: 38, icon: '🥣', image: photo('photo-1488477181946-6428a0291777') },
  { id: 'bananas', name: 'Robusta Bananas', detail: '6 pcs · Farm fresh', category: 'Fruits', price: 42, mrp: 50, icon: '🍌', image: photo('photo-1571771894821-ce9b6c11b08e') },
  { id: 'apples', name: 'Red Apples', detail: '4 pcs · Shimla', category: 'Fruits', price: 129, mrp: 150, icon: '🍎', image: photo('photo-1560806887-1e4cd0b6cbd6') },
  { id: 'tomatoes', name: 'Fresh Tomatoes', detail: '500 g · Local', category: 'Vegetables', price: 24, icon: '🍅', image: photo('photo-1546094096-0df4bcaaa337') },
  { id: 'potatoes', name: 'Potatoes', detail: '1 kg · Fresh pick', category: 'Vegetables', price: 32, icon: '🥔', image: photo('photo-1518977676601-b53f82aba655') },
  { id: 'onions', name: 'Red Onions', detail: '1 kg · Farm fresh', category: 'Vegetables', price: 36, mrp: 42, icon: '🧅', image: photo('photo-1508747703725-719777637510') },
  { id: 'bread', name: 'Harvest Brown Bread', detail: '400 g · Whole wheat', category: 'Bakery', price: 48, icon: '🍞', image: photo('photo-1598373182133-52452f7691ef') },
  { id: 'eggs', name: 'Farm Fresh Eggs', detail: '6 pcs · Protein rich', category: 'Dairy & Eggs', price: 54, mrp: 60, icon: '🥚', image: photo('photo-1506976785307-8732e854ad03') },
  { id: 'chips', name: "Lay's Classic Chips", detail: '52 g · Family favourite', category: 'Snacks', price: 20, icon: '🥔', image: photo('photo-1566478989037-eec170784d0b') },
  { id: 'cola', name: 'Coca-Cola', detail: '750 ml · Chilled', category: 'Beverages', price: 40, icon: '🥤', image: photo('photo-1554866585-cd94860890b7') },
  { id: 'juice', name: 'Real Orange Juice', detail: '1 L · No added colour', category: 'Beverages', price: 112, mrp: 125, icon: '🍊', image: photo('photo-1600271886742-f049cd451bba') },
  { id: 'paneer', name: 'Fresh Paneer', detail: '200 g · Soft & creamy', category: 'Dairy & Eggs', price: 86, icon: '🧀', image: photo('photo-1631452180519-c014fe946bc7') },
  { id: 'biscuits', name: 'Good Day Cookies', detail: '200 g · Butter cookies', category: 'Snacks', price: 35, icon: '🍪', image: photo('photo-1558961363-fa8fdf82db35') },
  { id: 'noodles', name: 'Maggi Masala Noodles', detail: 'Pack of 2 · 140 g', category: 'Snacks', price: 28, icon: '🍜', image: photo('photo-1569718212165-3a8278d5f624') },
  { id: 'rice', name: 'India Gate Basmati Rice', detail: '1 kg · Everyday', category: 'Household Essentials', price: 119, mrp: 139, icon: '🍚', image: photo('photo-1586201375761-83865001e31c') },
  { id: 'atta', name: 'Aashirvaad Atta', detail: '1 kg · Whole wheat', category: 'Household Essentials', price: 58, icon: '🌾', image: photo('photo-1627485937980-221c88ac04f9') },
  { id: 'butter', name: 'Amul Butter', detail: '100 g · Pasteurised', category: 'Dairy & Eggs', price: 58, icon: '🧈', image: photo('photo-1589985270826-4b7bb135bc9d') },
  { id: 'mango', name: 'Alphonso Mangoes', detail: '2 pcs · Sweet & juicy', category: 'Fruits', price: 149, icon: '🥭', image: photo('photo-1553279768-865429fa0078') },
  { id: 'spinach', name: 'Baby Spinach', detail: '200 g · Leafy greens', category: 'Vegetables', price: 32, icon: '🥬', image: photo('photo-1576045057995-568f588f82fb') },
  { id: 'shampoo', name: 'Dove Daily Shampoo', detail: '180 ml · Nourishing', category: 'Personal Care', price: 149, mrp: 170, icon: '🧴', image: photo('photo-1608248543803-ba4f8c70ae0b') },
  { id: 'soap', name: 'Dove Cream Beauty Bar', detail: 'Pack of 2 · 100 g each', category: 'Personal Care', price: 99, icon: '🧼', image: photo('photo-1600857544200-b2f666a9a2ec') },
  { id: 'paper', name: 'Softouch Paper Towels', detail: '2 rolls · 2-ply', category: 'Household Essentials', price: 79, icon: '🧻', image: photo('photo-1584556812952-905ffd0c611a') },
  { id: 'carrots', name: 'Crunchy Carrots', detail: '500 g · Ooty', category: 'Vegetables', price: 34, icon: '🥕', image: photo('photo-1445282768818-728615cc910a') },
];
