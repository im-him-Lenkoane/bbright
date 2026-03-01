const { Category, Product } = require('../models/index');
const { generateSlug } = require('../utils/slug');

exports.list = async (req, res, next) => {
  try { res.json(await Category.findAll({ where: { isVisible: true }, order: [['sortOrder','ASC']] })); } catch(e){next(e);}
};

exports.get = async (req, res, next) => {
  try {
    const cat = await Category.findByPk(req.params.id, { include: [{ model: Product, as: 'products', where: { status: 'active' }, required: false, limit: 20 }] });
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    res.json(cat);
  } catch(e){next(e);}
};

exports.create = async (req, res, next) => {
  try {
    const slug = req.body.slug || await generateSlug(req.body.name, Category);
    const cat = await Category.create({ ...req.body, slug });
    res.status(201).json(cat);
  } catch(e){next(e);}
};

exports.update = async (req, res, next) => {
  try {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    await cat.update(req.body);
    res.json(cat);
  } catch(e){next(e);}
};

exports.remove = async (req, res, next) => {
  try {
    await Category.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Category deleted' });
  } catch(e){next(e);}
};
