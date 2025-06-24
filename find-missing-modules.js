// find-missing-modules.js
// A script to find missing modules in your Node.js project
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

// Configuration
const rootDir = './server'; // Adjust this to your project root
const fileExtensions = ['.js', '.jsx']; // Add other extensions if needed

// Store all found imports
const allImports = new Set();
// Store existing files
const existingFiles = new Set();

// Function to extract requires and imports from a file
function extractImports(filePath, fileContent) {
  // Match all require statements
  const requireMatches = fileContent.match(/require\(['"](.*)['"]\)/g) || [];
  const requirePaths = requireMatches.map(match => match.match(/require\(['"](.*)['"]\)/)[1]);
  
  // Match all ES6 import statements
  const importMatches = fileContent.match(/import.*from\s+['"](.*)['"]/g) || [];
  const importPaths = importMatches.map(match => match.match(/from\s+['"](.*)['"]/)[1]);
  
  // Combine all paths
  return [...requirePaths, ...importPaths].filter(p => 
    // Only include local imports (not node_modules)
    p.startsWith('./') || p.startsWith('../')
  );
}

// Function to check if a module exists
function resolveModulePath(basePath, importPath) {
  try {
    // Handle directory index.js
    if (!path.extname(importPath)) {
      for (const ext of fileExtensions) {
        // Check for file with extension
        const filePath = path.resolve(basePath, `${importPath}${ext}`);
        if (fs.existsSync(filePath)) {
          return filePath;
        }
        
        // Check for index file in directory
        const indexPath = path.resolve(basePath, importPath, `index${ext}`);
        if (fs.existsSync(indexPath)) {
          return indexPath;
        }
      }
    } else {
      // If the import already has an extension
      const filePath = path.resolve(basePath, importPath);
      if (fs.existsSync(filePath)) {
        return filePath;
      }
    }
    
    return null;
  } catch (err) {
    console.error(`Error resolving module path: ${importPath}`, err);
    return null;
  }
}

// Recursive function to traverse directories
function traverseDirectory(currentDir) {
  try {
    const files = fs.readdirSync(currentDir);
    
    for (const file of files) {
      const filePath = path.join(currentDir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isDirectory()) {
        // Skip node_modules and other special directories
        if (file !== 'node_modules' && file !== '.git' && !file.startsWith('.')) {
          traverseDirectory(filePath);
        }
      } else if (fileExtensions.includes(path.extname(file))) {
        // Process JavaScript files
        existingFiles.add(filePath);
        
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const imports = extractImports(filePath, fileContent);
        
        for (const importPath of imports) {
          const basePath = path.dirname(filePath);
          allImports.add({ from: filePath, import: importPath, basePath });
        }
      }
    }
  } catch (err) {
    console.error(`Error traversing directory: ${currentDir}`, err);
  }
}

// Main function to find missing modules
function findMissingModules() {
  console.log('Searching for missing modules...');
  
  // Traverse the directory to collect all imports
  traverseDirectory(rootDir);
  
  // Check each import to see if it exists
  const missingModules = [];
  
  for (const importInfo of allImports) {
    const resolvedPath = resolveModulePath(importInfo.basePath, importInfo.import);
    
    if (!resolvedPath) {
      missingModules.push({
        from: importInfo.from,
        import: importInfo.import,
        possiblePath: path.resolve(importInfo.basePath, importInfo.import)
      });
    }
  }
  
  // Print results
  if (missingModules.length === 0) {
    console.log('No missing modules found!');
  } else {
    console.log(`Found ${missingModules.length} missing modules:`);
    
    for (const missing of missingModules) {
      console.log(`\nIn file: ${missing.from}`);
      console.log(`Missing import: ${missing.import}`);
      console.log(`Possible path: ${missing.possiblePath}`);
    }
  }
}

// Execute the script
findMissingModules();