// uploads.controller.js
const { s3Service } = require('../services/s3.service');

exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' });
    const url = await s3Service.upload(req.file, 'uploads');
    res.json({ url });
  } catch(e){next(e);}
};

exports.deleteImage = async (req, res, next) => {
  try {
    await s3Service.delete(req.body.key);
    res.json({ message: 'Image deleted' });
  } catch(e){next(e);}
};
