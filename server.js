// Import packages, initialize an express app, and define the port you will use
const express = require('express');
const { body, validationResult } = require('express-validator');
const app = express();
const PORT = 3000;

// Middleware to parse JSON
app.use(express.json());



// Data for the server
const menuItems = [
  {
    id: 1,
    name: "Classic Burger",
    description: "Beef patty with lettuce, tomato, and cheese on a sesame seed bun",
    price: 12.99,
    category: "entree",
    ingredients: ["beef", "lettuce", "tomato", "cheese", "bun"],
    available: true
  },
  {
    id: 2,
    name: "Chicken Caesar Salad",
    description: "Grilled chicken breast over romaine lettuce with parmesan and croutons",
    price: 11.50,
    category: "entree",
    ingredients: ["chicken", "romaine lettuce", "parmesan cheese", "croutons", "caesar dressing"],
    available: true
  },
  {
    id: 3,
    name: "Mozzarella Sticks",
    description: "Crispy breaded mozzarella served with marinara sauce",
    price: 8.99,
    category: "appetizer",
    ingredients: ["mozzarella cheese", "breadcrumbs", "marinara sauce"],
    available: true
  },
  {
    id: 4,
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with molten center, served with vanilla ice cream",
    price: 7.99,
    category: "dessert",
    ingredients: ["chocolate", "flour", "eggs", "butter", "vanilla ice cream"],
    available: true
  },
  {
    id: 5,
    name: "Fresh Lemonade",
    description: "House-made lemonade with fresh lemons and mint",
    price: 3.99,
    category: "beverage",
    ingredients: ["lemons", "sugar", "water", "mint"],
    available: true
  },
  {
    id: 6,
    name: "Fish and Chips",
    description: "Beer-battered cod with seasoned fries and coleslaw",
    price: 14.99,
    category: "entree",
    ingredients: ["cod", "beer batter", "potatoes", "coleslaw", "tartar sauce"],
    available: false
  }
];

// Request Logging Middleware
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  
  if (req.method === 'POST' || req.method === 'PUT') {
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
  }
  
  next();
};

// Apply logging middleware to all routes
app.use(requestLogger);

// Validation rules for menu items
const menuValidationRules = [
  body('name')
    .isString()
    .withMessage('Name must be a string')
    .isLength({ min: 3 })
    .withMessage('Name must be at least 3 characters long'),
  body('description')
    .isString()
    .withMessage('Description must be a string')
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters long'),
  body('price')
    .isNumeric()
    .withMessage('Price must be a number')
    .custom(value => value > 0)
    .withMessage('Price must be greater than 0'),
  body('category')
    .isString()
    .withMessage('Category must be a string')
    .isIn(['appetizer', 'entree', 'dessert', 'beverage'])
    .withMessage('Category must be one of: appetizer, entree, dessert, beverage'),
  body('ingredients')
    .isArray({ min: 1 })
    .withMessage('Ingredients must be an array with at least 1 ingredient'),
  body('available')
    .optional()
    .isBoolean()
    .withMessage('Available must be a boolean')
];

// GET /api/menu - Retrieve all menu items
app.get('/api/menu', (req, res) => {
  res.status(200).json(menuItems);
});

// GET /api/menu/:id - Retrieve a specific menu item
app.get('/api/menu/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const menuItem = menuItems.find(item => item.id === id);
  
  if (!menuItem) {
    return res.status(404).json({ error: 'Menu item not found' });
  }
  
  res.status(200).json(menuItem);
});

// POST /api/menu - Add a new menu item
app.post('/api/menu', menuValidationRules, (req, res) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const newMenuItem = {
    id: menuItems.length > 0 ? Math.max(...menuItems.map(item => item.id)) + 1 : 1,
    name: req.body.name,
    description: req.body.description,
    price: req.body.price,
    category: req.body.category,
    ingredients: req.body.ingredients,
    available: req.body.available !== undefined ? req.body.available : true
  };
  
  menuItems.push(newMenuItem);
  res.status(201).json(newMenuItem);
});

// PUT /api/menu/:id - Update an existing menu item
app.put('/api/menu/:id', menuValidationRules, (req, res) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const id = parseInt(req.params.id);
  const menuItemIndex = menuItems.findIndex(item => item.id === id);
  
  if (menuItemIndex === -1) {
    return res.status(404).json({ error: 'Menu item not found' });
  }
  
  menuItems[menuItemIndex] = {
    id: id,
    name: req.body.name,
    description: req.body.description,
    price: req.body.price,
    category: req.body.category,
    ingredients: req.body.ingredients,
    available: req.body.available !== undefined ? req.body.available : menuItems[menuItemIndex].available
  };
  
  res.status(200).json(menuItems[menuItemIndex]);
});

// DELETE /api/menu/:id - Remove a menu item
app.delete('/api/menu/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const menuItemIndex = menuItems.findIndex(item => item.id === id);
  
  if (menuItemIndex === -1) {
    return res.status(404).json({ error: 'Menu item not found' });
  }
  
  const deletedItem = menuItems.splice(menuItemIndex, 1)[0];
  res.status(200).json(deletedItem);
});

// Start the server
app.listen(PORT, () => {
  console.log(`Restaurant API server is running on http://localhost:${PORT}`);
});
