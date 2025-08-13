import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Save } from 'lucide-react';
import { db } from '../firebase';
import { addDoc, collection } from 'firebase/firestore';

const StockManager = ({ categories, onUpdate }) => {
  const [formData, setFormData] = useState({
    type: 'inward',
    date: new Date().toISOString().split('T')[0],
    fabricType: '',
    quantity: '',
    remarks: ''
  });

  const [lastSelectedCategory, setLastSelectedCategory] = useState('');

  // Load last selected category from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('lastSelectedCategory');
    if (saved && categories.some(cat => cat._id === saved)) {
      setFormData(prev => ({ ...prev, fabricType: saved }));
      setLastSelectedCategory(saved);
    }
  }, [categories]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'quantity') {
      // Decimal formatter: insert . after every 2 digits
      let formattedValue = value.replace(/[^\d]/g, '');
      if (formattedValue.length > 2) {
        formattedValue = formattedValue.slice(0, -2) + '.' + formattedValue.slice(-2);
      }
      setFormData(prev => ({ ...prev, [name]: formattedValue }));
    } else if (name === 'fabricType') {
      setFormData(prev => ({ ...prev, [name]: value }));
      setLastSelectedCategory(value);
      localStorage.setItem('lastSelectedCategory', value);
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.fabricType) {
      toast.error('Please select a fabric type');
      return;
    }

    try {
      await addDoc(collection(db, 'stockEntries'), {
        ...formData,
        quantity: parseFloat(formData.quantity),
        fabricTypeId: formData.fabricType,
        createdAt: Date.now()
      });
      toast.success(`${formData.type === 'inward' ? 'Inward' : 'Outward'} entry added successfully!`);
      
      // Reset form but keep the selected category
      setFormData(prev => ({
        type: prev.type,
        date: new Date().toISOString().split('T')[0],
        fabricType: prev.fabricType,
        quantity: '',
        remarks: ''
      }));
      
      onUpdate();
    } catch (error) {
      toast.error(error.message || 'Something went wrong!');
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'inward',
      date: new Date().toISOString().split('T')[0],
      fabricType: lastSelectedCategory,
      quantity: '',
      remarks: ''
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Stock Management</h2>
      </div>

      {/* Stock Entry Form */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Add Stock Entry</h3>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Entry Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Entry Type
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="inward"
                    checked={formData.type === 'inward'}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Inward</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="outward"
                    checked={formData.type === 'outward'}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Outward</span>
                </label>
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                required
                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fabric Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fabric Type
              </label>
              <select
                name="fabricType"
                value={formData.fabricType}
                onChange={handleInputChange}
                required
                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              >
                <option value="">Select a fabric type</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity (kg)
              </label>
              <input
                type="text"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="e.g., 12.50"
                required
                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
              <p className="mt-1 text-xs text-gray-500">
                Type numbers and decimal will be automatically formatted (e.g., 1200 becomes 12.00)
              </p>
            </div>
          </div>

          {/* Remarks/Purpose */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {formData.type === 'inward' ? 'Remarks' : 'Purpose'} (Optional)
            </label>
            <textarea
              name="remarks"
              value={formData.remarks}
              onChange={handleInputChange}
              rows={3}
              placeholder={formData.type === 'inward' ? 'Enter remarks for inward entry...' : 'Enter purpose for outward entry...'}
              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Reset Form
            </button>
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <Save className="h-4 w-4 mr-2" />
              Add Entry
            </button>
          </div>
        </form>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-800 mb-2">Instructions:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• <strong>Inward:</strong> Add stock that comes into your inventory</li>
          <li>• <strong>Outward:</strong> Record stock that goes out for use/sale</li>
          <li>• <strong>Quantity:</strong> Enter numbers and decimal will be automatically formatted</li>
          <li>• <strong>Category:</strong> Last selected category will be remembered for convenience</li>
        </ul>
      </div>
    </div>
  );
};

export default StockManager; 