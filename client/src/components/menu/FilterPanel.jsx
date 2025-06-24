import React from 'react';
import { FaFilter } from 'react-icons/fa';
import { menuFilters } from '../../constants/menuFilters';

const FilterPanel = ({ 
  selectedCategory,
  dietaryFilter,
  priceRange,
  sortBy,
  onCategoryChange,
  onDietaryChange,
  onPriceRangeChange,
  onSortChange
}) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="flex items-center mb-4">
        <FaFilter className="text-red-500 mr-2" />
        <h3 className="font-semibold text-gray-800">Filters</h3>
      </div>

      {/* Categories */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Categories</h4>
        <div className="space-y-2">          {menuFilters.categories.map((category) => (
            <label key={category.id} className="flex items-center space-x-2">
              <input
                type="radio"
                name="category"
                checked={selectedCategory === category.id}
                onChange={() => onCategoryChange(category.id)}
                className="text-red-500 focus:ring-red-500"
              />
              <span className="text-sm text-gray-600 capitalize">{category.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Dietary Preferences */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Dietary Preferences</h4>
        <div className="space-y-2">          {menuFilters.dietary.map((diet) => (
            <label key={diet.id} className="flex items-center space-x-2">
              <input
                type="radio"
                name="dietary"
                checked={dietaryFilter === diet.id}
                onChange={() => onDietaryChange(diet.id)}
                className="text-red-500 focus:ring-red-500"
              />
              <span className="text-sm text-gray-600 capitalize">{diet.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Price Range</h4>
        <div className="space-y-2">          {menuFilters.priceRanges.map((range) => (
            <label key={range.id} className="flex items-center space-x-2">
              <input
                type="radio"
                name="priceRange"
                checked={priceRange[0] === range.range[0] && priceRange[1] === range.range[1]}
                onChange={() => onPriceRangeChange(range.range)}
                className="text-red-500 focus:ring-red-500"
              />
              <span className="text-sm text-gray-600">{range.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort By */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Sort By</h4>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full p-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
        >
          {menuFilters.sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default FilterPanel;