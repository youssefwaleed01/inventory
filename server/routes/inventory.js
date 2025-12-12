const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/inventory/products
// @desc    Get all products
// @access  Private
router.get('/products', protect, async (req, res) => {
  try {
    const { category, lowStock } = req.query;
    let query = {};

    if (category) {
      query.category = category;
    }

    if (lowStock === 'true') {
      query.$expr = { $lte: ['$currentStock', '$minStockLevel'] };
    }

    const products = await Product.find(query)
      .populate('supplier', 'name contactPerson')
      .sort({ name: 1 });

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/inventory/products
// @desc    Create new product
// @access  Private (Inventory, Admin, Manager, Employee)
router.post('/products', [
  protect,
  authorize('admin', 'manager', 'employee'),
  body('name').notEmpty().withMessage('Product name is required'),
  body('sku').notEmpty().withMessage('SKU is required'),
  body('category').isIn(['raw-material', 'finished-good', 'component']).withMessage('Valid category is required'),
  body('unit').notEmpty().withMessage('Unit is required'),
  body('unitCost').isNumeric().withMessage('Valid unit cost is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/inventory/products/:id
// @desc    Update product
// @access  Private (Inventory, Admin)
router.put('/products/:id', [
  protect,
  authorize('admin', 'manager')
], async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/inventory/products/:id/adjust
// @desc    Adjust product stock
// @access  Private (Inventory, Admin)
router.post('/products/:id/adjust', [
  protect,
  authorize('admin', 'manager'),
  body('quantity').isNumeric().withMessage('Valid quantity is required'),
  body('type').isIn(['in', 'out']).withMessage('Type must be in or out'),
  body('notes').notEmpty().withMessage('Notes are required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const { quantity, type, notes } = req.body;

    // Update stock
    if (type === 'in') {
      product.currentStock += quantity;
    } else {
      if (product.currentStock < quantity) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient stock for adjustment'
        });
      }
      product.currentStock -= quantity;
    }

    await product.save();

    res.json({
      success: true,
      data: {
        product
      }
    });
  } catch (error) {
    console.error('Adjust stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/inventory/low-stock
// @desc    Get low stock alerts
// @access  Private
router.get('/low-stock', protect, async (req, res) => {
  try {
    const products = await Product.find({
      $expr: { $lte: ['$currentStock', '$minStockLevel'] },
      isActive: true
    })
    .populate('supplier', 'name contactPerson email')
    .sort({ currentStock: 1 });

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/inventory/products/:id
// @desc    Delete product
// @access  Private (Inventory, Admin)
router.delete('/products/:id', [
  protect,
  authorize('admin', 'manager')
], async (req, res) => {
  try {
    console.log('Delete product request - User:', req.user?.email, 'Role:', req.user?.role);
    console.log('Product ID:', req.params.id);
    
    const product = await Product.findById(req.params.id);
    if (!product) {
      console.log('Product not found with ID:', req.params.id);
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/inventory/stock-value
// @desc    Get total stock value
// @access  Private
router.get('/stock-value', protect, async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    
    const stockValue = products.reduce((total, product) => {
      return total + (product.currentStock * product.unitCost);
    }, 0);

    const stockMetrics = {
      totalValue: stockValue,
      totalProducts: products.length,
      totalItems: products.reduce((sum, product) => sum + product.currentStock, 0),
      averageValue: products.length > 0 ? stockValue / products.length : 0
    };

    res.json({
      success: true,
      data: stockMetrics
    });
  } catch (error) {
    console.error('Get stock value error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
