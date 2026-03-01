const { s3 } = require('../config/s3');
const { PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');

const s3Service = {
  async upload(file, folder = 'uploads') {
    const key = `${folder}/${uuidv4()}-${Date.now()}.webp`;
    const optimised = await sharp(file.buffer).webp({ quality: 85 }).resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).toBuffer();
    await s3.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: optimised,
      ContentType: 'image/webp',
      ACL: 'public-read'
    }));
    const { getImageUrl } = require('../config/s3');
    return getImageUrl(key);
  },

  async delete(key) {
    try {
      await s3.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
    } catch (err) { console.error('S3 delete error:', err.message); }
  }
};

module.exports = { s3Service };
