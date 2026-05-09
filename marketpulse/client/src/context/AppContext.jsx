import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AppContext = createContext(null);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [holdings, setHoldings] = useState([]);
  const [news, setNews] = useState([]);
  const [corporateActions, setCorporateActions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectedBrokers, setConnectedBrokers] = useState([]);

  useEffect(() => {
    // Simulated initial data load - will be replaced with actual API calls
    loadInitialData();
  }, []);

  async function loadInitialData() {
    try {
      // In production, these would be actual API calls
      // const [portfolioRes, holdingsRes, newsRes] = await Promise.all([
      //   axios.get(`${API_BASE_URL}/portfolio`),
      //   axios.get(`${API_BASE_URL}/holdings`),
      //   axios.get(`${API_BASE_URL}/news`)
      // ]);
      
      // Simulated data for demo
      setPortfolio(mockPortfolio);
      setHoldings(mockHoldings);
      setNews(mockNews);
      setCorporateActions(mockCorporateActions);
      setAlerts(mockAlerts);
      setThemes(mockThemes);
      setConnectedBrokers(['zerodha']);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function connectBroker(brokerName, credentials) {
    // Implementation for broker OAuth connection
    console.log(`Connecting to ${brokerName}...`);
  }

  async function createAlert(alertConfig) {
    // Implementation for creating custom alerts
    setAlerts(prev => [...prev, { ...alertConfig, id: Date.now() }]);
  }

  async function deleteAlert(alertId) {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  }

  async function executePaperTrade(trade) {
    // Implementation for paper trading
    console.log('Executing paper trade:', trade);
  }

  const value = {
    user,
    portfolio,
    holdings,
    news,
    corporateActions,
    alerts,
    themes,
    loading,
    connectedBrokers,
    connectBroker,
    createAlert,
    deleteAlert,
    executePaperTrade,
    refreshData: loadInitialData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

// Mock Data for Demo
const mockPortfolio = {
  totalValue: 1250000,
  totalInvested: 1000000,
  totalPnL: 250000,
  totalPnLPercent: 25.0,
  dayPnL: 15000,
  dayPnLPercent: 1.2,
  sectorAllocation: [
    { sector: 'BFSI', allocation: 35, value: 437500 },
    { sector: 'IT', allocation: 25, value: 312500 },
    { sector: 'Pharma', allocation: 20, value: 250000 },
    { sector: 'Auto', allocation: 12, value: 150000 },
    { sector: 'Energy', allocation: 8, value: 100000 },
  ],
};

const mockHoldings = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd',
    quantity: 100,
    avgPrice: 2450,
    currentPrice: 2680,
    invested: 245000,
    currentValue: 268000,
    pnl: 23000,
    pnlPercent: 9.39,
    sector: 'Energy',
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd',
    quantity: 200,
    avgPrice: 1520,
    currentPrice: 1680,
    invested: 304000,
    currentValue: 336000,
    pnl: 32000,
    pnlPercent: 10.53,
    sector: 'BFSI',
  },
  {
    symbol: 'INFY',
    name: 'Infosys Ltd',
    quantity: 150,
    avgPrice: 1380,
    currentPrice: 1520,
    invested: 207000,
    currentValue: 228000,
    pnl: 21000,
    pnlPercent: 10.14,
    sector: 'IT',
  },
  {
    symbol: 'SUNPHARMA',
    name: 'Sun Pharmaceutical Industries Ltd',
    quantity: 250,
    avgPrice: 980,
    currentPrice: 1120,
    invested: 245000,
    currentValue: 280000,
    pnl: 35000,
    pnlPercent: 14.29,
    sector: 'Pharma',
  },
  {
    symbol: 'MARUTI',
    name: 'Maruti Suzuki India Ltd',
    quantity: 50,
    avgPrice: 9800,
    currentPrice: 10500,
    invested: 490000,
    currentValue: 525000,
    pnl: 35000,
    pnlPercent: 7.14,
    sector: 'Auto',
  },
];

const mockNews = [
  {
    id: 1,
    ticker: 'RELIANCE',
    title: 'Reliance Industries announces major investment in Green Hydrogen project',
    summary: 'RIL commits ₹60,000 crore towards renewable energy initiatives, positioning itself as a leader in the green hydrogen space.',
    sentiment: 85,
    source: 'Economic Times',
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    category: 'corporate',
    themes: ['Green Hydrogen', 'Renewable Energy'],
  },
  {
    id: 2,
    ticker: 'HDFCBANK',
    title: 'HDFC Bank reports strong Q3 results, NPA ratio improves',
    summary: 'The bank posted a 20% YoY growth in net profit with asset quality showing significant improvement.',
    sentiment: 78,
    source: 'Moneycontrol',
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    category: 'earnings',
    themes: ['BFSI', 'Banking'],
  },
  {
    id: 3,
    ticker: 'INFY',
    title: 'Infosys secures $2 billion multi-year deal from European client',
    summary: 'Major contract win strengthens Infosys position in the European market amid global IT spending recovery.',
    sentiment: 82,
    source: 'Business Standard',
    publishedAt: new Date(Date.now() - 10800000).toISOString(),
    category: 'corporate',
    themes: ['IT Services', 'Digital Transformation'],
  },
  {
    id: 4,
    ticker: 'TATAMOTORS',
    title: 'Tata Motors EV sales surge 150% in December quarter',
    summary: 'Strong demand for Nexon EV and Tiago EV drives electric vehicle segment growth.',
    sentiment: 75,
    source: 'Reuters',
    publishedAt: new Date(Date.now() - 14400000).toISOString(),
    category: 'sales',
    themes: ['EV', 'Auto'],
  },
  {
    id: 5,
    ticker: 'MARKET',
    title: 'RBI maintains repo rate at 6.5%, signals cautious stance',
    summary: 'Central bank keeps rates unchanged citing inflation concerns while supporting growth.',
    sentiment: 45,
    source: 'Mint',
    publishedAt: new Date(Date.now() - 18000000).toISOString(),
    category: 'macro',
    themes: ['Monetary Policy', 'BFSI'],
  },
];

const mockCorporateActions = [
  {
    id: 1,
    ticker: 'RELIANCE',
    type: 'dividend',
    description: 'Interim Dividend of ₹9 per share',
    recordDate: '2024-02-15',
    exDate: '2024-02-14',
    amount: 9,
    status: 'upcoming',
  },
  {
    id: 2,
    ticker: 'TCS',
    type: 'buyback',
    description: 'Share buyback program worth ₹18,000 crore',
    recordDate: '2024-02-20',
    exDate: '2024-02-19',
    amount: null,
    status: 'upcoming',
  },
  {
    id: 3,
    ticker: 'INFY',
    type: 'earnings',
    description: 'Q3 FY24 Results Announcement',
    recordDate: '2024-01-18',
    exDate: null,
    amount: null,
    status: 'completed',
  },
  {
    id: 4,
    ticker: 'WIPRO',
    type: 'split',
    description: 'Stock split in ratio 1:2 (face value ₹10 to ₹5)',
    recordDate: '2024-03-01',
    exDate: '2024-02-28',
    amount: null,
    status: 'upcoming',
  },
];

const mockAlerts = [
  {
    id: 1,
    name: 'RELIANCE Breakout Alert',
    condition: 'price_above',
    value: 2700,
    triggered: false,
    createdAt: '2024-01-10',
  },
  {
    id: 2,
    name: 'HDFCBANK Volume Spike',
    condition: 'volume_spike',
    value: 2,
    triggered: false,
    createdAt: '2024-01-08',
  },
  {
    id: 3,
    name: 'Negative Sentiment Alert - IT Sector',
    condition: 'sentiment_below',
    value: 30,
    triggered: true,
    createdAt: '2024-01-05',
  },
];

const mockThemes = [
  {
    id: 1,
    name: 'Green Hydrogen',
    description: 'Companies involved in green hydrogen production and related infrastructure',
    stocks: ['RELIANCE', 'NTPC', 'IOC', 'BPCL'],
    avgSentiment: 78,
    momentum: 'strong_bullish',
    recentContracts: 3,
  },
  {
    id: 2,
    name: 'Semiconductor Mission',
    description: 'Beneficiaries of India\'s semiconductor manufacturing push',
    stocks: ['TATAELXSI', 'KPITTECH', 'CYIENT'],
    avgSentiment: 72,
    momentum: 'bullish',
    recentContracts: 5,
  },
  {
    id: 3,
    name: 'Railway Infrastructure',
    description: 'Companies poised to benefit from railway modernization',
    stocks: ['RVNL', 'IRCON', 'RAILTEL'],
    avgSentiment: 85,
    momentum: 'very_bullish',
    recentContracts: 12,
  },
  {
    id: 4,
    name: 'Defence Manufacturing',
    description: 'Indigenous defence production under Atmanirbhar Bharat',
    stocks: ['HAL', 'BEL', 'BDL', 'MAZGAON'],
    avgSentiment: 80,
    momentum: 'bullish',
    recentContracts: 8,
  },
];
