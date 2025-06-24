require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');
const config = require('../config/database');

// Nigerian fusion pizzas
const nigerianPizzas = [
  {
    name: 'Suya Chicken Pizza',
    description: 'Our signature pizza topped with spicy suya-seasoned chicken, red onions, fresh bell peppers, and a special suya sauce base',
    category: 'pizza',
    subcategory: 'specialty',
    prices: {
      small: 4500,
      medium: 5500,
      large: 6500,
      xl: 7500
    },
    image: '/images/menu/suya-chicken.jpg',
    ingredients: ['Suya Chicken', 'Red Onions', 'Bell Peppers', 'Suya Spice', 'Mozzarella Cheese', 'Suya Sauce'],
    isVegetarian: false,
    isSpicy: true,
    isPopular: true,
    isNew: true,
    preparationTime: 20
  },
  {
    name: 'Jollof Rice Pizza',
    description: 'A unique fusion pizza with our special jollof rice sauce base, topped with grilled chicken, diced tomatoes, and Nigerian spices',
    category: 'pizza',
    subcategory: 'specialty',
    prices: {
      small: 4500,
      medium: 5500,
      large: 6500,
      xl: 7500
    },
    image: '/images/menu/jollof-pizza.jpg',
    ingredients: ['Jollof Rice Sauce', 'Grilled Chicken', 'Tomatoes', 'Bell Peppers', 'Nigerian Spices', 'Mozzarella Cheese'],
    isVegetarian: false,
    isSpicy: true,
    isNew: true,
    preparationTime: 25
  },
  {
    name: 'Egusi Pizza',
    description: 'A bold Nigerian fusion pizza featuring egusi sauce base, spinach, dried fish, and traditional spices',
    category: 'pizza',
    subcategory: 'specialty',
    prices: {
      small: 4800,
      medium: 5800,
      large: 6800,
      xl: 7800
    },
    image: '/images/menu/egusi-pizza.jpg',
    ingredients: ['Egusi Sauce', 'Spinach', 'Dried Fish', 'Red Bell Peppers', 'African Spices', 'Mozzarella Cheese'],
    isVegetarian: false,
    isSpicy: false,
    isNew: true,
    preparationTime: 25
  }
];

// International pizzas
const foreignPizzas = [
  {
    name: 'Margherita',
    description: 'Classic Italian pizza with fresh tomatoes, mozzarella, basil, and extra virgin olive oil',
    category: 'pizza',
    subcategory: 'classic',
    prices: {
      small: 4000,
      medium: 5000,
      large: 6000,
      xl: 7000
    },
    image: '/images/menu/margherita.jpg',
    ingredients: ['Fresh Tomatoes', 'Buffalo Mozzarella', 'Fresh Basil', 'Extra Virgin Olive Oil', 'Tomato Sauce'],
    isVegetarian: true,
    isSpicy: false,
    isPopular: true,
    preparationTime: 15
  },
  {
    name: 'Mediterranean Delight',
    description: 'Mediterranean-inspired pizza with olives, feta cheese, sun-dried tomatoes, and fresh herbs',
    category: 'pizza',
    subcategory: 'specialty',
    prices: {
      small: 4500,
      medium: 5500,
      large: 6500,
      xl: 7500
    },
    image: '/images/menu/mediterranean.jpg',
    ingredients: ['Kalamata Olives', 'Feta Cheese', 'Sun-dried Tomatoes', 'Fresh Herbs', 'Red Onions', 'Mozzarella Cheese'],
    isVegetarian: true,
    isSpicy: false,
    preparationTime: 20
  },
  {
    name: 'Thai Chicken',
    description: 'Asian fusion pizza with sweet chili sauce, grilled chicken, peanuts, and fresh cilantro',
    category: 'pizza',
    subcategory: 'specialty',
    prices: {
      small: 4800,
      medium: 5800,
      large: 6800,
      xl: 7800
    },
    image: '/images/menu/thai-chicken.jpg',
    ingredients: ['Grilled Chicken', 'Sweet Chili Sauce', 'Peanuts', 'Red Onions', 'Bell Peppers', 'Cilantro', 'Mozzarella Cheese'],
    isVegetarian: false,
    isSpicy: true,
    isNew: true,
    preparationTime: 20
  },
  {
    name: 'Mexican Fiesta',
    description: 'Spicy Mexican-style pizza with ground beef, jalapeños, corn, and our special salsa sauce',
    category: 'pizza',
    subcategory: 'specialty',
    prices: {
      small: 4800,
      medium: 5800,
      large: 6800,
      xl: 7800
    },
    image: '/images/menu/mexican-fiesta.jpg',
    ingredients: ['Ground Beef', 'Jalapeños', 'Corn', 'Red Onions', 'Black Olives', 'Salsa Sauce', 'Mozzarella Cheese'],
    isVegetarian: false,
    isSpicy: true,
    isPopular: true,
    preparationTime: 20
  }
];

async function addMenuItems() {
  try {    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Add Nigerian pizzas
    for (const pizza of nigerianPizzas) {
      try {
        await MenuItem.create(pizza);
        console.log(`Added ${pizza.name}`);
      } catch (err) {
        if (err.code === 11000) {
          console.log(`${pizza.name} already exists, skipping...`);
        } else {
          console.error(`Error adding ${pizza.name}:`, err.message);
        }
      }
    }

    // Add foreign pizzas
    for (const pizza of foreignPizzas) {
      try {
        await MenuItem.create(pizza);
        console.log(`Added ${pizza.name}`);
      } catch (err) {
        if (err.code === 11000) {
          console.log(`${pizza.name} already exists, skipping...`);
        } else {
          console.error(`Error adding ${pizza.name}:`, err.message);
        }
      }
    }

    console.log('Finished adding menu items');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

addMenuItems();
