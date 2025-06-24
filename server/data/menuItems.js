// Menu items data
const pizzas = {
  nigerian: [
    {
      name: 'Suya Chicken Pizza',
      description: 'Our signature pizza loaded with tender suya-spiced grilled chicken, caramelized red onions, fresh bell peppers, all on a special suya sauce base. The perfect fusion of Italian and Nigerian flavors.',
      category: 'pizza', 
      subcategory: 'specialty',
      prices: {
        small: 4500,
        medium: 5500,
        large: 6500,
        xl: 7500
      },
      image: '/images/menu/suya-chicken.jpg',
      ingredients: ['Suya-Spiced Chicken', 'Caramelized Red Onions', 'Bell Peppers', 'Yaji (Suya Spice)', 'Premium Mozzarella', 'House-made Suya Sauce'],
      isVegetarian: false,
      isSpicy: true,
      isPopular: true,
      isNew: true,
      preparationTime: 20,
      nutritionalInfo: {
        calories: 285,
        protein: 18,
        carbs: 26,
        fat: 12,
        allergens: ['gluten', 'dairy']
      },
      customizationOptions: [
        { name: 'Extra Chicken', price: 800, type: 'topping' },
        { name: 'Extra Spicy', price: 0, type: 'sauce' },
        { name: 'Extra Cheese', price: 500, type: 'cheese' }
      ]
    },
    {
      name: 'Jollof Rice Pizza',
      description: 'Experience the taste of Nigeria in every bite with our innovative jollof rice pizza. Our special jollof sauce base is topped with tender grilled chicken, sweet bell peppers, and a blend of authentic Nigerian spices.',
      category: 'pizza',
      subcategory: 'specialty',
      prices: {
        small: 4500,
        medium: 5500,
        large: 6500,
        xl: 7500
      },
      image: '/images/menu/jollof-pizza.jpg',
      ingredients: ['House-made Jollof Sauce', 'Grilled Chicken', 'Fresh Tomatoes', 'Sweet Bell Peppers', 'Nigerian Spice Blend', 'Premium Mozzarella'],
      isVegetarian: false,
      isSpicy: true,
      isNew: true,
      preparationTime: 25,
      nutritionalInfo: {
        calories: 295,
        protein: 16,
        carbs: 28,
        fat: 14,
        allergens: ['gluten', 'dairy']
      },
      customizationOptions: [
        { name: 'Extra Chicken', price: 800, type: 'topping' },
        { name: 'Extra Spicy', price: 0, type: 'sauce' },
        { name: 'Extra Cheese', price: 500, type: 'cheese' }
      ]
    },
    {
      name: 'Egusi Special Pizza',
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
    },
    {
      name: 'Efo Riro Special',
      description: 'A unique Nigerian fusion pizza featuring our house-made efo riro sauce base, topped with smoked fish, assorted meat, and fresh ugu leaves. A perfect blend of traditional and modern.',
      category: 'pizza',
      subcategory: 'specialty',
      prices: {
        small: 4800,
        medium: 5800,
        large: 6800,
        xl: 7800
      },
      image: '/images/menu/efo-riro-pizza.jpg',
      ingredients: ['Efo Riro Sauce', 'Smoked Fish', 'Assorted Meat', 'Ugu Leaves', 'Red Bell Peppers', 'Premium Mozzarella'],
      isVegetarian: false,
      isSpicy: true,
      isNew: true,
      preparationTime: 25,
      nutritionalInfo: {
        calories: 310,
        protein: 22,
        carbs: 28,
        fat: 14,
        allergens: ['fish', 'gluten', 'dairy']
      },
      customizationOptions: [
        { name: 'Extra Fish', price: 800, type: 'topping' },
        { name: 'Extra Spicy', price: 0, type: 'sauce' }
      ]
    },
    {
      name: 'Asun Lovers',
      description: 'Spicy peppered goat meat (Asun) on our special red sauce base, with grilled peppers and onions. A pizza that packs the full flavor of Nigerian asun.',
      category: 'pizza',
      subcategory: 'specialty',
      prices: {
        small: 5000,
        medium: 6000,
        large: 7000,
        xl: 8000
      },
      image: '/images/menu/asun-pizza.jpg',
      ingredients: ['Spicy Goat Meat', 'Grilled Peppers', 'Red Onions', 'Scotch Bonnet', 'Special Red Sauce', 'Premium Mozzarella'],
      isVegetarian: false,
      isSpicy: true,
      isPopular: true,
      preparationTime: 25,
      nutritionalInfo: {
        calories: 320,
        protein: 24,
        carbs: 26,
        fat: 15,
        allergens: ['gluten', 'dairy']
      },
      customizationOptions: [
        { name: 'Extra Asun', price: 1000, type: 'topping' },
        { name: 'Extra Spicy', price: 0, type: 'sauce' }
      ]
    },
    {
      name: 'Yaji Chicken Supreme',
      description: 'Our signature pizza featuring yaji-spiced grilled chicken, sweet peppers, and red onions on a special yaji-infused sauce base. A perfect blend of Hausa spices.',
      category: 'pizza',
      subcategory: 'specialty',
      prices: {
        small: 4700,
        medium: 5700,
        large: 6700,
        xl: 7700
      },
      image: '/images/menu/yaji-supreme.jpg',
      ingredients: ['Yaji-spiced Chicken', 'Sweet Peppers', 'Red Onions', 'Yaji Sauce', 'Fresh Herbs', 'Premium Mozzarella'],
      isVegetarian: false,
      isSpicy: true,
      isNew: true,
      preparationTime: 22,
      nutritionalInfo: {
        calories: 290,
        protein: 20,
        carbs: 28,
        fat: 13,
        allergens: ['gluten', 'dairy']
      },
      customizationOptions: [
        { name: 'Extra Chicken', price: 800, type: 'topping' },
        { name: 'Extra Yaji', price: 200, type: 'sauce' }
      ]
    },
    {
      name: 'Efo Riro Special Pizza',
      description: 'A unique Nigerian fusion pizza featuring our special spinach (efo riro) sauce base, topped with smoked fish, bell peppers, and a blend of local spices.',
      category: 'pizza',
      subcategory: 'specialty',
      prices: {
        small: 4800,
        medium: 5800,
        large: 6800,
        xl: 7800
      },
      image: '/images/menu/efo-pizza.jpg',
      ingredients: ['Efo Riro Sauce', 'Smoked Fish', 'Bell Peppers', 'Local Spices', 'Premium Mozzarella'],
      isVegetarian: false,
      isSpicy: true,
      isNew: true,
      preparationTime: 25,
      nutritionalInfo: {
        calories: 290,
        protein: 18,
        carbs: 24,
        fat: 14,
        allergens: ['gluten', 'dairy', 'fish']
      },
      customizationOptions: [
        { name: 'Extra Fish', price: 800, type: 'topping' },
        { name: 'Extra Spicy', price: 0, type: 'sauce' },
        { name: 'Extra Cheese', price: 500, type: 'cheese' }
      ]
    },
    {
      name: 'Asun Delight Pizza',
      description: 'Spicy grilled goat meat (asun) on our signature tomato base, with caramelized onions and fresh peppers. A meat lover\'s dream!',
      category: 'pizza',
      subcategory: 'specialty',
      prices: {
        small: 5000,
        medium: 6000,
        large: 7000,
        xl: 8000
      },
      image: '/images/menu/asun-pizza.jpg',
      ingredients: ['Spicy Goat Meat (Asun)', 'Caramelized Onions', 'Fresh Peppers', 'Tomato Sauce', 'Premium Mozzarella'],
      isVegetarian: false,
      isSpicy: true,
      isPopular: true,
      preparationTime: 25,
      nutritionalInfo: {
        calories: 320,
        protein: 22,
        carbs: 26,
        fat: 16,
        allergens: ['gluten', 'dairy']
      },
      customizationOptions: [
        { name: 'Extra Asun', price: 1000, type: 'topping' },
        { name: 'Extra Spicy', price: 0, type: 'sauce' },
        { name: 'Extra Cheese', price: 500, type: 'cheese' }
      ]
    },
    {
      name: 'Seafood Okro Pizza',
      description: 'A coastal-inspired pizza with our special okro sauce base, topped with fresh shrimp, crayfish, and calabash nutmeg. A unique taste of Nigerian seafood.',
      category: 'pizza',
      subcategory: 'specialty',
      prices: {
        small: 5200,
        medium: 6200,
        large: 7200,
        xl: 8200
      },
      image: '/images/menu/okro-pizza.jpg',
      ingredients: ['Okro Sauce', 'Fresh Shrimp', 'Crayfish', 'Calabash Nutmeg', 'Bell Peppers', 'Premium Mozzarella'],
      isVegetarian: false,
      isSpicy: false,
      isNew: true,
      preparationTime: 25,
      nutritionalInfo: {
        calories: 285,
        protein: 20,
        carbs: 24,
        fat: 12,
        allergens: ['gluten', 'dairy', 'shellfish', 'crustaceans']
      },
      customizationOptions: [
        { name: 'Extra Shrimp', price: 1200, type: 'topping' },
        { name: 'Add Spice', price: 0, type: 'sauce' },
        { name: 'Extra Cheese', price: 500, type: 'cheese' }
      ]
    }
  ],
  international: [
    {
      name: 'Margherita Classic',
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
      description: 'Experience the taste of the Mediterranean with our carefully crafted pizza featuring imported Kalamata olives, creamy feta cheese, sweet sun-dried tomatoes, and aromatic fresh herbs on our signature crispy crust.',
      category: 'pizza',
      subcategory: 'specialty',
      prices: {
        small: 4500,
        medium: 5500,
        large: 6500,
        xl: 7500
      },
      image: '/images/menu/mediterranean.jpg',
      ingredients: ['Kalamata Olives', 'Greek Feta', 'Sun-dried Tomatoes', 'Fresh Herbs', 'Red Onions', 'Premium Mozzarella'],
      isVegetarian: true,
      isSpicy: false,
      nutritionalInfo: {
        calories: 280,
        protein: 12,
        carbs: 34,
        fat: 11,
        allergens: ['gluten', 'dairy']
      },
      customizationOptions: [
        { name: 'Extra Feta', price: 600, type: 'cheese' },
        { name: 'Extra Olives', price: 400, type: 'topping' },
        { name: 'Gluten-Free Base', price: 1000, type: 'crust' }
      ],
      preparationTime: 18
    },
    {
      name: 'Thai Chicken Fusion',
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
  ]
};

const sides = [
  {
    name: 'Suya Wings',
    description: 'Crispy chicken wings coated in our signature suya spice blend, served with a spicy yaji dipping sauce',
    category: 'sides',
    prices: {
      regular: 3800
    },
    image: '/images/menu/suya-wings.jpg',
    ingredients: ['Chicken Wings', 'Suya Spice Blend', 'Yaji Sauce', 'Sliced Onions', 'Fresh Tomatoes'],
    isVegetarian: false,
    isSpicy: true,
    nutritionalInfo: {
      calories: 280,
      protein: 24,
      carbs: 8,
      fat: 16,
      allergens: ['peanuts']
    },
    isPopular: true,
    isPopular: true,
    preparationTime: 15
  },
  {
    name: 'Garlic Bread Supreme',
    description: 'Freshly baked bread topped with garlic butter, herbs, and melted mozzarella',
    category: 'sides',
    prices: {
      regular: 2000
    },
    image: '/images/menu/garlic-bread.jpg',
    ingredients: ['Fresh Bread', 'Garlic Butter', 'Italian Herbs', 'Mozzarella Cheese'],
    isVegetarian: true,
    isSpicy: false,
    preparationTime: 10
  },
  {
    name: 'Loaded Potato Wedges',
    description: 'Seasoned potato wedges topped with cheese, bacon bits, and sour cream',
    category: 'sides',
    prices: {
      regular: 2500
    },
    image: '/images/menu/potato-wedges.jpg',
    ingredients: ['Potato Wedges', 'Cheddar Cheese', 'Bacon Bits', 'Sour Cream', 'Green Onions'],
    isVegetarian: false,
    isSpicy: false,
    preparationTime: 12
  },
  {
    name: 'Peppered Turkey Wings',
    description: 'Crispy turkey wings tossed in our spicy Nigerian pepper sauce, served with fresh cucumber sticks and dipping sauce.',
    category: 'sides',
    subcategory: 'wings',
    prices: {
      regular: 3800
    },
    image: '/images/menu/turkey-wings.jpg',
    ingredients: ['Turkey Wings', 'Pepper Sauce', 'African Spices', 'Cucumber', 'Dipping Sauce'],
    isVegetarian: false,
    isSpicy: true,
    isPopular: true,
    preparationTime: 18,
    nutritionalInfo: {
      calories: 320,
      protein: 28,
      carbs: 8,
      fat: 18,
      allergens: []
    },
    customizationOptions: [
      { name: 'Extra Spicy', price: 0, type: 'sauce' },
      { name: 'Extra Dip', price: 300, type: 'addon' }
    ]
  },
  {
    name: 'Suya Beef Salad',
    description: 'Fresh mixed greens topped with suya-spiced beef strips, cherry tomatoes, cucumber, and our house-made citrus dressing.',
    category: 'sides',
    subcategory: 'salads',
    prices: {
      regular: 3500
    },
    image: '/images/menu/suya-salad.jpg',
    ingredients: ['Suya Beef', 'Mixed Greens', 'Cherry Tomatoes', 'Cucumber', 'Red Onions', 'Citrus Dressing'],
    isVegetarian: false,
    isSpicy: true,
    isNew: true,
    preparationTime: 12,
    nutritionalInfo: {
      calories: 280,
      protein: 22,
      carbs: 12,
      fat: 16,
      allergens: []
    },
    customizationOptions: [
      { name: 'Extra Beef', price: 800, type: 'topping' },
      { name: 'Extra Dressing', price: 200, type: 'sauce' }
    ]
  },
  {
    name: 'Peppered Gizzard',
    description: 'Tender chicken gizzards sautéed in our spicy pepper sauce with onions and bell peppers',
    category: 'sides',
    prices: {
      regular: 3000
    },
    image: '/images/menu/peppered-gizzard.jpg',
    ingredients: ['Chicken Gizzards', 'Pepper Sauce', 'Onions', 'Bell Peppers', 'African Spices'],
    isVegetarian: false,
    isSpicy: true,
    nutritionalInfo: {
      calories: 220,
      protein: 26,
      carbs: 6,
      fat: 12,
      allergens: []
    },
    isPopular: true,
    preparationTime: 15
  },
  {
    name: 'Yam Fries',
    description: 'Crispy yam fries seasoned with African spices, served with our special dipping sauce',
    category: 'sides',
    prices: {
      regular: 2000
    },
    image: '/images/menu/yam-fries.jpg',
    ingredients: ['Fresh Yam', 'African Spices', 'Special Dipping Sauce'],
    isVegetarian: true,
    isSpicy: false,
    nutritionalInfo: {
      calories: 180,
      protein: 3,
      carbs: 32,
      fat: 6,
      allergens: []
    },
    preparationTime: 12
  },
  {
    name: 'Plantain Chips',
    description: 'Crunchy plantain chips seasoned with our special spice blend',
    category: 'sides',
    prices: {
      regular: 1500
    },
    image: '/images/menu/plantain-chips.jpg',
    ingredients: ['Ripe Plantains', 'Special Spice Blend', 'Sea Salt'],
    isVegetarian: true,
    isSpicy: false,
    nutritionalInfo: {
      calories: 160,
      protein: 1,
      carbs: 28,
      fat: 7,
      allergens: []
    },
    preparationTime: 10
  }
];

const drinks = [
  {
    name: 'Chapman Fizz',
    description: 'Our signature Nigerian Chapman drink with a twist - mixed with sparkling water and fresh fruit garnish.',
    category: 'drinks',
    prices: {
      regular: 1500
    },
    image: '/images/menu/chapman.jpg',
    ingredients: ['Grenadine', 'Sprite', 'Fanta', 'Angostura Bitters', 'Fresh Cucumber', 'Fresh Lime'],
    isVegetarian: true,
    isSpicy: false,
    isPopular: true,
    preparationTime: 5,
    nutritionalInfo: {
      calories: 120,
      protein: 0,
      carbs: 30,
      fat: 0,
      allergens: []
    },
    customizationOptions: [
      { name: 'Less Sweet', price: 0, type: 'addon' },
      { name: 'Extra Garnish', price: 200, type: 'addon' }
    ]
  },
  {
    name: 'Zobo Punch',
    description: 'Traditional Nigerian Zobo (Hibiscus) drink, perfectly spiced with ginger and pineapple, served chilled.',
    category: 'drinks',
    prices: {
      regular: 1200
    },
    image: '/images/menu/zobo.jpg',
    ingredients: ['Hibiscus Flowers', 'Pineapple', 'Ginger', 'Cloves', 'Natural Sweetener'],
    isVegetarian: true,
    isSpicy: false,
    isNew: true,
    preparationTime: 5,
    nutritionalInfo: {
      calories: 80,
      protein: 0,
      carbs: 20,
      fat: 0,
      allergens: []
    },
    customizationOptions: [
      { name: 'Less Sweet', price: 0, type: 'addon' },
      { name: 'Add Mint', price: 100, type: 'addon' }
    ]
  }
];

const desserts = [
  {
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with a gooey molten center, served with vanilla ice cream',
    category: 'desserts',
    prices: {
      regular: 3000
    },
    image: '/images/menu/lava-cake.jpg',
    ingredients: ['Chocolate', 'Flour', 'Eggs', 'Vanilla Ice Cream'],
    isVegetarian: true,
    isSpicy: false,
    isPopular: true,
    preparationTime: 15
  },
  {
    name: 'Tiramisu',
    description: 'Classic Italian dessert made with layers of coffee-dipped ladyfingers and mascarpone cream',
    category: 'desserts',
    prices: {
      regular: 3500
    },
    image: '/images/menu/tiramisu.jpg',
    ingredients: ['Ladyfingers', 'Mascarpone', 'Coffee', 'Cocoa Powder'],
    isVegetarian: true,
    isSpicy: false,
    preparationTime: 10
  },
  {
    name: 'Cinnamon Dough Balls',
    description: 'Sweet dough balls dusted with cinnamon sugar, served with chocolate sauce',
    category: 'desserts',
    prices: {
      regular: 2500
    },
    image: '/images/menu/dough-balls.jpg',
    ingredients: ['Pizza Dough', 'Cinnamon Sugar', 'Chocolate Sauce'],
    isVegetarian: true,
    isSpicy: false,
    isNew: true,
    preparationTime: 12
  }
];

module.exports = {
  pizzas,
  sides,
  drinks,
  desserts
};
