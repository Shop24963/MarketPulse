import express from 'express';
import { optionalAuth } from '../middleware/auth.js';
import { MarketNews } from '../models/MarketNews.js';
import { UserPortfolio } from '../models/UserPortfolio.js';

const router = express.Router();

// @route   GET /api/news
// @desc    Get news with filtering and pagination
// @access  Public (Optional Auth)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { 
      ticker, 
      sector, 
      theme, 
      sentiment, 
      sourceType,
      page = 1, 
      limit = 20 
    } = req.query;
    
    const query = {};
    
    if (ticker) query.ticker = ticker;
    if (sector) query.sector = sector;
    if (theme) query.themes = theme;
    if (sourceType) query.sourceType = sourceType;
    if (sentiment) {
      const scoreRange = {
        'very-positive': { $gte: 80 },
        'positive': { $gte: 60, $lt: 80 },
        'neutral': { $gte: 40, $lt: 60 },
        'negative': { $gte: 20, $lt: 40 },
        'very-negative': { $lt: 20 },
      };
      query.sentimentScore = scoreRange[sentiment];
    }
    
    const skip = (page - 1) * limit;
    
    const [news, total] = await Promise.all([
      MarketNews.find(query)
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      MarketNews.countDocuments(query),
    ]);
    
    res.json({
      success: true,
      news,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get news error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching news' 
    });
  }
});

// @route   GET /api/news/portfolio-relevant
// @desc    Get news relevant to user's portfolio holdings
// @access  Private
router.get('/portfolio-relevant', optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      return res.json({
        success: true,
        news: [],
        message: 'Authentication required for portfolio-specific news',
      });
    }
    
    // Get user's portfolio tickers
    const portfolio = await UserPortfolio.findOne({ userId: req.user.id });
    
    if (!portfolio || !portfolio.holdings || portfolio.holdings.length === 0) {
      return res.json({
        success: true,
        news: [],
      });
    }
    
    const tickers = portfolio.holdings.map(h => h.ticker);
    const sectors = [...new Set(portfolio.holdings.map(h => h.sector).filter(Boolean))];
    
    // Get news for portfolio tickers and sectors
    const news = await MarketNews.find({
      $or: [
        { ticker: { $in: tickers } },
        { sector: { $in: sectors } },
      ],
    })
      .sort({ publishedAt: -1 })
      .limit(50)
      .lean();
    
    // Add relevance flag
    const newsWithRelevance = news.map(item => ({
      ...item,
      isHolding: tickers.includes(item.ticker),
      isSectorRelated: sectors.includes(item.sector),
    }));
    
    res.json({
      success: true,
      news: newsWithRelevance,
    });
  } catch (error) {
    console.error('Get portfolio news error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching portfolio news' 
    });
  }
});

// @route   GET /api/news/:ticker
// @desc    Get news for a specific ticker
// @access  Public
router.get('/:ticker', async (req, res) => {
  try {
    const { ticker } = req.params;
    const { limit = 30 } = req.query;
    
    const news = await MarketNews.find({ ticker })
      .sort({ publishedAt: -1 })
      .limit(parseInt(limit))
      .lean();
    
    // Calculate average sentiment
    const avgSentiment = news.length > 0
      ? news.reduce((sum, n) => sum + n.sentimentScore, 0) / news.length
      : 50;
    
    res.json({
      success: true,
      news,
      sentimentSummary: {
        average: Math.round(avgSentiment),
        label: avgSentiment >= 80 ? 'very-positive' 
               : avgSentiment >= 60 ? 'positive' 
               : avgSentiment >= 40 ? 'neutral' 
               : avgSentiment >= 20 ? 'negative' 
               : 'very-negative',
      },
    });
  } catch (error) {
    console.error('Get ticker news error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching ticker news' 
    });
  }
});

export default router;
