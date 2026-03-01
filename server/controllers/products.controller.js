const { Op } = require('sequelize');
const { Product, Category, ProductVariant, ProductImage, Review } = require('../models/index');
const { s3Service } = require('../services/s3.service');
const { generateSlug } = require('../utils/slug');
const { generateSKU } = require('../utils/skuGenerator');
const { paginate } = require('../utils/paginate');
const { socialQueue } = require('../jobs/queue');

exports.list = async (req, res, next) => {
  try {
    const { category, status, minPrice, maxPrice, search, sort = 'createdAt', order = 'DESC', page = 1, limit = 24 } = req.query;
    const where = { status: status || 'active' };
    if (category) where.categoryId = category;
    if (minPrice || maxPrice) where.price = {};
    if (minPrice) where.price[Op.gte] = minPrice;
    if (maxPrice) where.price[Op.lte] = maxPrice;
    if (search) where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } },
      { tags: { [Op.contains]: [search] } }
    ];

    const result = await paginate(Product, { where, include: [
      { model: Category, as: 'category', attributes: ['id','name','slug'] },
      { model: ProductImage, as: 'images', where: { isPrimary: true }, required: false },
    ], order: [[sort, order]] }, page, limit);

    res.json(result);
  } catch (err) { next(err); }
};

exports.featured = async (req, res, next) => {
  try {
    const sections = ['trending', 'new', 'hot'];
    const result = {};
    for (const tag of sections) {
      result[tag] = await Product.findAll({
        where: { sectionTag: tag, status: 'active' },
        include: [{ model: ProductImage, as: 'images', required: false }],
        limit: 8, order: [['salesCount', 'DESC']]
      });
    }
    // Newborns
    result.newborns = await Product.findAll({
      where: { ageRange: { [Op.iLike]: '%newborn%' }, status: 'active' },
      include: [{ model: ProductImage, as: 'images', required: false }],
      limit: 8
    });
    // Motorists
    result.motorists = await Product.findAll({
      where: { '$category.slug$': 'for-motorists', status: 'active' },
      include: [
        { model: Category, as: 'category' },
        { model: ProductImage, as: 'images', required: false }
      ],
      limit: 8
    });
    res.json(result);
  } catch (err) { next(err); }
};

exports.bySection = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      where: { sectionTag: req.params.tag, status: 'active' },
      include: [{ model: ProductImage, as: 'images', required: false }],
      limit: 20
    });
    res.json(products);
  } catch (err) { next(err); }
};

exports.search = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const products = await Product.findAll({
      where: {
        [Op.or]: [
          { name: { [Op.iLike]: `%${q}%` } },
          { description: { [Op.iLike]: `%${q}%` } },
          { brand: { [Op.iLike]: `%${q}%` } }
        ],
        status: 'active'
      },
      include: [{ model: ProductImage, as: 'images', required: false }],
      limit: 20
    });
    res.json(products);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        { model: Category, as: 'category' },
        { model: ProductVariant, as: 'variants' },
        { model: ProductImage, as: 'images', order: [['sortOrder','ASC']] },
        { model: Review, as: 'reviews', where: { isApproved: true }, required: false, limit: 10 }
      ]
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    await product.increment('viewCount');
    res.json(product);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, categoryId, description, shortDescription, price, comparePrice, costPrice,
      stock, status, sectionTag, ageRange, ageGroupTarget, gender, tags, seasons, brand,
      isFeatured, lowStockThreshold, variants } = req.body;

    const slug = await generateSlug(name, Product);
    const sku = generateSKU(categoryId, name);

    const product = await Product.create({
      name, slug, sku, categoryId, description, shortDescription, price, comparePrice,
      costPrice, stock, status, sectionTag, ageRange, ageGroupTarget, gender,
      tags: tags ? JSON.parse(tags) : [],
      seasons: seasons ? JSON.parse(seasons) : [],
      brand, isFeatured, lowStockThreshold
    });

    // Save variants
    if (variants) {
      const parsedVariants = JSON.parse(variants);
      for (const v of parsedVariants) {
        await ProductVariant.create({ ...v, productId: product.id });
      }
    }

    // Upload images
    if (req.files?.length) {
      for (let i = 0; i < req.files.length; i++) {
        const url = await s3Service.upload(req.files[i], `products/${product.id}`);
        await ProductImage.create({ productId: product.id, url, isPrimary: i === 0, sortOrder: i });
      }
    }

    const full = await Product.findByPk(product.id, { include: [
      { model: ProductImage, as: 'images' },
      { model: ProductVariant, as: 'variants' }
    ]});
    res.status(201).json(full);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const updates = { ...req.body };
    if (updates.tags) updates.tags = JSON.parse(updates.tags);
    if (updates.seasons) updates.seasons = JSON.parse(updates.seasons);
    if (updates.name && updates.name !== product.name) updates.slug = await generateSlug(updates.name, Product);
    await product.update(updates);
    res.json(product);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    await product.update({ status: 'archived' });
    res.json({ message: 'Product archived' });
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    await product.update({ status: req.body.status });
    res.json(product);
  } catch (err) { next(err); }
};

exports.bulkImport = async (req, res, next) => {
  try {
    // CSV/Excel import logic would parse req.file
    res.json({ message: 'Bulk import initiated', count: 0 });
  } catch (err) { next(err); }
};

exports.queueSocialPost = async (req, res, next) => {
  try {
    await socialQueue.add('post', { productId: req.params.id, ...req.body });
    res.json({ message: 'Social post queued' });
  } catch (err) { next(err); }
};
