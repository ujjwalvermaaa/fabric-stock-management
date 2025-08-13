import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { db } from './firebase';
import { collection, getDocs } from 'firebase/firestore';
import Dashboard from './components/Dashboard';
import CategoryManager from './components/CategoryManager';
import StockManager from './components/StockManager';
import EntryLogs from './components/EntryLogs';
import { Package, FolderOpen, Plus, List } from 'lucide-react';

// axios base URL no longer required when using Firebase, but keep for safety if any axios calls remain
axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [categories, setCategories] = useState([]);
  const [stockEntries, setStockEntries] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalInward: 0,
    totalOutward: 0,
    available: 0,
    categoryStats: []
  });

  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const categoriesSnap = await getDocs(collection(db, 'categories'));
      const categoriesList = categoriesSnap.docs.map(d => ({ _id: d.id, ...d.data() }));

      const stockSnap = await getDocs(collection(db, 'stockEntries'));
      const rawStock = stockSnap.docs.map(d => ({ _id: d.id, ...d.data() }));

      const categoryById = new Map(categoriesList.map(c => [c._id, c]));
      const normalizedStock = rawStock.map(e => ({
        ...e,
        fabricType: { _id: e.fabricTypeId, name: categoryById.get(e.fabricTypeId)?.name || 'Unknown' },
        quantity: typeof e.quantity === 'number' ? e.quantity : parseFloat(e.quantity || '0')
      }));

      setCategories(categoriesList);
      setStockEntries(normalizedStock);
      calculateDashboardStats(categoriesList, normalizedStock);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const calculateDashboardStats = (categories, entries) => {
    const categoryStats = categories.map(category => {
      const categoryEntries = entries.filter(entry => entry.fabricType._id === category._id);
      const totalInward = categoryEntries
        .filter(entry => entry.type === 'inward')
        .reduce((sum, entry) => sum + entry.quantity, 0);
      const totalOutward = categoryEntries
        .filter(entry => entry.type === 'outward')
        .reduce((sum, entry) => sum + entry.quantity, 0);
      const available = totalInward - totalOutward;

      return {
        categoryName: category.name,
        totalInward,
        totalOutward,
        available
      };
    });

    const totalInward = categoryStats.reduce((sum, cat) => sum + cat.totalInward, 0);
    const totalOutward = categoryStats.reduce((sum, cat) => sum + cat.totalOutward, 0);
    const available = totalInward - totalOutward;

    setDashboardStats({
      totalInward,
      totalOutward,
      available,
      categoryStats
    });
  };

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: Package },
    { id: 'categories', name: 'Categories', icon: FolderOpen },
    { id: 'stock', name: 'Stock Management', icon: Plus },
    { id: 'logs', name: 'Entry Logs', icon: List }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              Fabric Stock Management
            </h1>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-3 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {activeTab === 'dashboard' && (
          <Dashboard stats={dashboardStats} categories={categories} />
        )}
        {activeTab === 'categories' && (
          <CategoryManager categories={categories} onUpdate={fetchData} />
        )}
        {activeTab === 'stock' && (
          <StockManager categories={categories} onUpdate={fetchData} />
        )}
        {activeTab === 'logs' && (
          <EntryLogs stockEntries={stockEntries} categories={categories} onUpdate={fetchData} />
        )}
      </main>
    </div>
  );
}

export default App; 