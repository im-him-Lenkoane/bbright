const { OfficerInventory, StockTransfer, Product, FulfillmentOfficer } = require('../models/index');
const { emailService } = require('../services/email.service');

exports.officerInventory = async (req, res, next) => {
  try {
    const inventory = await OfficerInventory.findAll({
      where: { officerId: req.params.officerId },
      include: [{ model: Product, as: 'product', attributes: ['name','sku','price','lowStockThreshold'] }]
    });
    res.json(inventory);
  } catch (err) { next(err); }
};

exports.transfers = async (req, res, next) => {
  try {
    const transfers = await StockTransfer.findAll({
      include: [{ model: FulfillmentOfficer, as: 'officer' }, { model: Product, as: 'product' }],
      order: [['createdAt','DESC']]
    });
    res.json(transfers);
  } catch (err) { next(err); }
};

exports.sendStock = async (req, res, next) => {
  try {
    const { officerId, productId, qty, notes } = req.body;
    const transfer = await StockTransfer.create({ officerId, productId, qty, sentBy: req.user.id, notes, status: 'in_transit', sentAt: new Date() });

    // Deduct from main stock
    await Product.decrement('stock', { by: qty, where: { id: productId } });
    res.status(201).json(transfer);
  } catch (err) { next(err); }
};

exports.receiveStock = async (req, res, next) => {
  try {
    const transfer = await StockTransfer.findByPk(req.params.id);
    if (!transfer) return res.status(404).json({ error: 'Transfer not found' });
    await transfer.update({ status: 'received', receivedAt: new Date() });

    // Update officer inventory
    const [inv, created] = await OfficerInventory.findOrCreate({
      where: { officerId: transfer.officerId, productId: transfer.productId },
      defaults: { officerId: transfer.officerId, productId: transfer.productId, qtyAssigned: 0 }
    });
    await inv.increment('qtyAssigned', { by: transfer.qty });
    await inv.update({ lastRestockedAt: new Date() });
    res.json(transfer);
  } catch (err) { next(err); }
};

exports.lowStock = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      where: { status: 'active' },
      having: ['stock < "low_stock_threshold"']
    });
    res.json(products);
  } catch (err) { next(err); }
};

exports.overview = async (req, res, next) => {
  try {
    const officers = await FulfillmentOfficer.findAll({
      where: { isActive: true },
      include: [{ model: OfficerInventory, as: 'inventory', include: [{ model: Product, as: 'product' }] }]
    });
    res.json(officers);
  } catch (err) { next(err); }
};
