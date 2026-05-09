import express from 'express';
import { protect } from '../middleware/auth.js';
import { UserPortfolio } from '../models/UserPortfolio.js';
import { PriceHistory } from '../models/PriceHistory.js';

const router = express.Router();

// @route   GET /api/portfolio
// @desc    Get user's portfolio
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let portfolio = await UserPortfolio.findOne({ userId: req.user.id });
    
    if (!portfolio) {
      // Create empty portfolio if doesn't exist
      portfolio = await UserPortfolio.create({
        userId: req.user.id,
      });
    }
    
    res.json({
      success: true,
      portfolio,
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching portfolio' 
    });
  }
});

// @route   POST /api/portfolio/sync
// @desc    Sync portfolio with broker data
// @access  Private
router.post('/sync', protect, async (req, res) => {
  try {
    const { brokerName, holdings } = req.body;
    
    let portfolio = await UserPortfolio.findOne({ userId: req.user.id });
    
    if (!portfolio) {
      portfolio = await UserPortfolio.create({ userId: req.user.id });
    }
    
    // Update holdings from broker
    if (holdings && Array.isArray(holdings)) {
      // Clear existing holdings and add new ones
      portfolio.holdings = holdings.map(h => ({
        ticker: h.ticker,
        companyName: h.companyName,
        quantity: h.quantity,
        averagePrice: h.averagePrice,
        currentPrice: h.currentPrice || h.averagePrice,
        investedValue: h.quantity * h.averagePrice,
        currentValue: h.quantity * (h.currentPrice || h.averagePrice),
        unrealizedPnL: h.quantity * ((h.currentPrice || h.averagePrice) - h.averagePrice),
        sector: h.sector,
        brokerName: brokerName,
      }));
      
      // Calculate totals
      portfolio.totalInvestedValue = portfolio.holdings.reduce((sum, h) => sum + h.investedValue, 0);
      portfolio.totalCurrentValue = portfolio.holdings.reduce((sum, h) => sum + h.currentValue, 0);
      portfolio.totalUnrealizedPnL = portfolio.totalCurrentValue - portfolio.totalInvestedValue;
      portfolio.totalUnrealizedPnLPercent = portfolio.totalInvestedValue > 0 
        ? (portfolio.totalUnrealizedPnL / portfolio.totalInvestedValue) * 100 
        : 0;
      
      // Calculate sector allocation
      const sectorMap = {};
      portfolio.holdings.forEach(h => {
        if (h.sector) {
          sectorMap[h.sector] = (sectorMap[h.sector] || 0) + h.currentValue;
        }
      });
      
      portfolio.sectorAllocation = Object.entries(sectorMap).map(([sector, value]) => ({
        sector,
        value,
        percentage: (value / portfolio.totalCurrentValue) * 100,
      }));
      
      // Assess concentration risk
      const maxSectorExposure = Math.max(...portfolio.sectorAllocation.map(s => s.percentage), 0);
      portfolio.riskMetrics.concentrationRisk = maxSectorExposure > 40 ? 'high' : maxSectorExposure > 25 ? 'medium' : 'low';
      
      portfolio.lastSyncedAt = new Date();
      portfolio.syncStatus = 'completed';
      await portfolio.save();
    }
    
    res.json({
      success: true,
      message: 'Portfolio synced successfully',
      portfolio,
    });
  } catch (error) {
    console.error('Sync portfolio error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error syncing portfolio' 
    });
  }
});

// @route   GET /api/portfolio/analysis
// @desc    Get portfolio health analysis
// @access  Private
router.get('/analysis', protect, async (req, res) => {
  try {
    const portfolio = await UserPortfolio.findOne({ userId: req.user.id });
    
    if (!portfolio) {
      return res.json({
        success: true,
        analysis: {
          sectorConcentration: [],
          riskLevel: 'low',
          taxLossOpportunities: [],
          daysToTaxDeadline: 0,
        },
      });
    }
    
    // Tax-loss harvesting opportunities
    const taxLossOpportunities = portfolio.holdings
      .filter(h => h.unrealizedPnL < 0)
      .map(h => ({
        ticker: h.ticker,
        unrealizedLoss: Math.abs(h.unrealizedPnL),
        isEligibleForHarvesting: true,
        estimatedTaxSaving: Math.abs(h.unrealizedPnL) * 0.15, // STCG rate
      }));
    
    // Days to March 31st deadline
    const now = new Date();
    const currentYear = now.getFullYear();
    const deadline = new Date(currentYear, 2, 31); // March 31
    if (now > deadline) {
      deadline.setFullYear(currentYear + 1);
    }
    const daysToDeadline = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    
    res.json({
      success: true,
      analysis: {
        sectorConcentration: portfolio.sectorAllocation,
        riskLevel: portfolio.riskMetrics.concentrationRisk,
        taxLossOpportunities,
        daysToTaxDeadline: daysToDeadline,
        totalUnrealizedLoss: Math.abs(Math.min(0, portfolio.totalUnrealizedPnL)),
      },
    });
  } catch (error) {
    console.error('Portfolio analysis error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error analyzing portfolio' 
    });
  }
});

export default router;
