const { ProductSuggestion, Product, ProductImage } = require('../models/index');
const { claudeService } = require('../services/claude.service');
const { googleService } = require('../services/google.service');
const { Op } = require('sequelize');

exports.create = async (req, res, next) => {
  try {
    const { description, imageUrl, selectedImageUrl, email } = req.body;
    const suggestion = await ProductSuggestion.create({
      userId: req.user?.id,
      description, imageUrl, selectedImageUrl, email
    });
    // Auto-run AI analysis
    const analysis = await claudeService.analyseProductSuggestion(description, selectedImageUrl);
    await suggestion.update({ aiAnalysis: analysis, aiMatchedProducts: analysis.matchedProducts });
    res.status(201).json(suggestion);
  } catch (err) { next(err); }
};

exports.imageSearch = async (req, res, next) => {
  try {
    const { query } = req.body;
    const images = await googleService.searchImages(query);
    res.json(images);
  } catch (err) { next(err); }
};

exports.aiAnalyse = async (req, res, next) => {
  try {
    const { description, imageUrl } = req.body;

    // Check existing stock for matches
    const products = await Product.findAll({
      where: { status: 'active' },
      include: [{ model: ProductImage, as: 'images', required: false }],
      limit: 50
    });

    const analysis = await claudeService.analyseProductSuggestion(description, imageUrl, products);
    res.json(analysis);
  } catch (err) { next(err); }
};

exports.adminList = async (req, res, next) => {
  try {
    const suggestions = await ProductSuggestion.findAll({ order: [['createdAt','DESC']] });
    res.json(suggestions);
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const s = await ProductSuggestion.findByPk(req.params.id);
    if (!s) return res.status(404).json({ error: 'Not found' });
    await s.update({ status: req.body.status, adminNote: req.body.adminNote });
    res.json(s);
  } catch (err) { next(err); }
};
