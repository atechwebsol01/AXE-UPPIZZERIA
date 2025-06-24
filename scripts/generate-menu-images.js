const fs = require('fs');
const path = require('path');
const menuItems = require('../server/data/menuItems');

// Helper function to extract unique image paths
function extractImagePaths(items) {
    const imagePaths = new Set();
    
    // Function to process an item
    function processItem(item) {
        if (item.image && !item.image.startsWith('http')) {
            // Remove the leading slash if present
            const cleanPath = item.image.startsWith('/') ? item.image.slice(1) : item.image;
            imagePaths.add(cleanPath);
        }
    }
    
    // Process all categories
    if (items.pizzas) {
        // Process Nigerian pizzas
        items.pizzas.nigerian.forEach(processItem);
        // Process international pizzas
        items.pizzas.international.forEach(processItem);
    }
    if (items.sides) {
        items.sides.forEach(processItem);
    }
    if (items.drinks) {
        items.drinks.forEach(processItem);
    }
    if (items.desserts) {
        items.desserts.forEach(processItem);
    }
    
    return Array.from(imagePaths);
}

// Get all image paths from menu items
const imagePaths = extractImagePaths(menuItems);

// Create the necessary directories
function createDirectoryIfNotExists(dirPath) {
    const fullPath = path.join(process.cwd(), '..', 'client', 'public', dirPath);
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
        console.log(`Created directory: ${fullPath}`);
    }
}

// Create directories for all paths
imagePaths.forEach(imagePath => {
    const directory = path.dirname(imagePath);
    createDirectoryIfNotExists(directory);
});

// Log the image paths that need to be added
console.log('\nRequired image paths:');
imagePaths.forEach(path => {
    console.log(path);
});
