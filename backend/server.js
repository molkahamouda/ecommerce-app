const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const PERSIST = process.env.PERSIST === 'true';
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'db.json');

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    if (process.env.NODE_ENV !== 'test') {
      console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Math.round(ms)} ms)`);
    }
  });
  next();
});

const SEED = {
  categories: [
    { id: 1, name: 'Computers', description: 'Laptops and desktop computers' },
    { id: 2, name: 'Accessories', description: 'Mice, keyboards, hubs and cables' },
    { id: 3, name: 'Audio', description: 'Headphones and speakers' },
  ],
  products: [
    { id: 1, name: 'Laptop Pro', price: 1200, description: 'A powerful laptop for professionals', category: 'Computers' },
    { id: 2, name: 'Wireless Mouse', price: 25, description: 'Ergonomic wireless mouse', category: 'Accessories' },
    { id: 3, name: 'Mechanical Keyboard', price: 75, description: 'RGB mechanical keyboard', category: 'Accessories' },
  ],
};

let products;
let categories;
let currentId;
let currentCategoryId;

function resetData() {
  products = structuredClone(SEED.products);
  categories = structuredClone(SEED.categories);
  currentId = 4;
  currentCategoryId = 4;
}

function loadData() {
  resetData();
  if (PERSIST && fs.existsSync(DATA_FILE)) {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    products = data.products ?? products;
    categories = data.categories ?? categories;
    currentId = Math.max(0, ...products.map(p => p.id)) + 1;
    currentCategoryId = Math.max(0, ...categories.map(c => c.id)) + 1;
  }
}

function saveData() {
  if (!PERSIST) return;
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify({ products, categories }, null, 2));
}

loadData();

function validateProduct(body, { partial = false } = {}) {
  const { name, price, category } = body;
  if (!partial && (!name || price === undefined)) {
    return 'Name and price are required';
  }
  if (name !== undefined && (typeof name !== 'string' || name.trim() === '')) {
    return 'Name must be a non-empty string';
  }
  if (price !== undefined && (typeof price !== 'number' || Number.isNaN(price) || price <= 0)) {
    return 'Price must be a number greater than 0';
  }
  if (category !== undefined && category !== '' && !categories.some(c => c.name === category)) {
    return `Unknown category "${category}"`;
  }
  return null;
}

const findById = (list, id) => list.find(item => item.id === parseInt(id));

app.get('/api/products', (req, res) => {
  const search = (req.query.search ?? '').toString().trim().toLowerCase();
  if (!search) {
    return res.json(products);
  }
  res.json(products.filter(p => p.name.toLowerCase().includes(search)));
});

app.get('/api/products/:id', (req, res) => {
  const product = findById(products, req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

app.post('/api/products', (req, res) => {
  const error = validateProduct(req.body ?? {});
  if (error) {
    return res.status(400).json({ message: error });
  }
  const { name, price, description, category } = req.body;
  const newProduct = {
    id: currentId++,
    name: name.trim(),
    price,
    description: description || '',
    category: category || '',
  };
  products.push(newProduct);
  saveData();
  res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req, res) => {
  const product = findById(products, req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  const error = validateProduct(req.body ?? {}, { partial: true });
  if (error) {
    return res.status(400).json({ message: error });
  }
  const { name, price, description, category } = req.body;
  product.name = name ?? product.name;
  product.price = price ?? product.price;
  product.description = description ?? product.description;
  product.category = category ?? product.category;
  saveData();
  res.json(product);
});

app.delete('/api/products/:id', (req, res) => {
  const index = products.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }
  products.splice(index, 1);
  saveData();
  res.status(204).send();
});

function validateCategory(body, { partial = false } = {}, currentIdToIgnore = null) {
  const { name } = body;
  if (!partial && !name) {
    return 'Name is required';
  }
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') return 'Name must be a non-empty string';
    const taken = categories.some(
      c => c.name.toLowerCase() === name.trim().toLowerCase() && c.id !== currentIdToIgnore
    );
    if (taken) return `Category "${name.trim()}" already exists`;
  }
  return null;
}

app.get('/api/categories', (req, res) => {
  res.json(categories.map(c => ({
    ...c,
    productCount: products.filter(p => p.category === c.name).length,
  })));
});

app.get('/api/categories/:id', (req, res) => {
  const category = findById(categories, req.params.id);
  if (!category) {
    return res.status(404).json({ message: 'Category not found' });
  }
  res.json(category);
});

app.post('/api/categories', (req, res) => {
  const error = validateCategory(req.body ?? {});
  if (error) {
    return res.status(400).json({ message: error });
  }
  const { name, description } = req.body;
  const newCategory = { id: currentCategoryId++, name: name.trim(), description: description || '' };
  categories.push(newCategory);
  saveData();
  res.status(201).json(newCategory);
});

app.put('/api/categories/:id', (req, res) => {
  const category = findById(categories, req.params.id);
  if (!category) {
    return res.status(404).json({ message: 'Category not found' });
  }
  const error = validateCategory(req.body ?? {}, { partial: true }, category.id);
  if (error) {
    return res.status(400).json({ message: error });
  }
  const { name, description } = req.body;
  const oldName = category.name;
  category.name = name?.trim() ?? category.name;
  category.description = description ?? category.description;

  if (category.name !== oldName) {
    products.filter(p => p.category === oldName).forEach(p => (p.category = category.name));
  }
  saveData();
  res.json(category);
});

app.delete('/api/categories/:id', (req, res) => {
  const index = categories.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: 'Category not found' });
  }
  const used = products.filter(p => p.category === categories[index].name).length;
  if (used > 0) {
    return res.status(409).json({
      message: `Category is used by ${used} product(s). Reassign them before deleting it.`,
    });
  }
  categories.splice(index, 1);
  saveData();
  res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    if (PERSIST) console.log(`Persistence enabled: ${DATA_FILE}`);
  });
}

module.exports = { app, resetData };
