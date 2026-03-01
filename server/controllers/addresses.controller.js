const { Address } = require('../models/index');
const { googleService } = require('../services/google.service');

exports.list = async (req, res, next) => {
  try { res.json(await Address.findAll({ where: { userId: req.user.id } })); } catch(e){next(e);}
};

exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body, userId: req.user.id };
    if (!data.lat && data.street) {
      const geo = await googleService.geocodeAddress(`${data.street}, ${data.city}, South Africa`);
      if (geo) { data.lat = geo.lat; data.lng = geo.lng; }
    }
    if (req.body.isDefault) await Address.update({ isDefault: false }, { where: { userId: req.user.id } });
    const address = await Address.create(data);
    res.status(201).json(address);
  } catch(e){next(e);}
};

exports.update = async (req, res, next) => {
  try {
    const addr = await Address.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!addr) return res.status(404).json({ error: 'Address not found' });
    await addr.update(req.body);
    res.json(addr);
  } catch(e){next(e);}
};

exports.remove = async (req, res, next) => {
  try {
    await Address.destroy({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: 'Address deleted' });
  } catch(e){next(e);}
};

exports.setDefault = async (req, res, next) => {
  try {
    await Address.update({ isDefault: false }, { where: { userId: req.user.id } });
    await Address.update({ isDefault: true }, { where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: 'Default address updated' });
  } catch(e){next(e);}
};
