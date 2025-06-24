require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');
const { pizzas, sides, drinks, desserts } = require('../data/menuItems');

async function seedMenu() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Clear existing menu items
    console.log('Clearing existing menu items...');
    await MenuItem.deleteMany({});

    // Add all Nigerian pizzas
    console.log('\nAdding Nigerian pizzas...');
    for (const pizza of pizzas.nigerian) {
      try {
        await MenuItem.create(pizza);
        console.log(`Added: ${pizza.name}`);
      } catch (error) {
        console.error(`Error adding ${pizza.name}:`, error.message);
      }
    }

    // Add all International pizzas
    console.log('\nAdding International pizzas...');
    for (const pizza of pizzas.international) {
      try {
        await MenuItem.create(pizza);
        console.log(`Added: ${pizza.name}`);
      } catch (error) {
        console.error(`Error adding ${pizza.name}:`, error.message);
      }
    }

    // Add all sides
    console.log('\nAdding sides...');
    for (const side of sides) {
      try {
        await MenuItem.create(side);
        console.log(`Added: ${side.name}`);
      } catch (error) {
        console.error(`Error adding ${side.name}:`, error.message);
      }
    }

    // Add all drinks
    console.log('\nAdding drinks...');
    for (const drink of drinks) {
      try {
        await MenuItem.create(drink);
        console.log(`Added: ${drink.name}`);
      } catch (error) {
        console.error(`Error adding ${drink.name}:`, error.message);
      }
    }

    // Add all desserts
    console.log('\nAdding desserts...');
    for (const dessert of desserts) {
      try {
        await MenuItem.create(dessert);
        console.log(`Added: ${dessert.name}`);
      } catch (error) {
        console.error(`Error adding ${dessert.name}:`, error.message);
      }
    }

    console.log('\nFinished seeding menu items');
  } catch (error) {
    console.error('Error seeding menu:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run seeding
seedMenu();
