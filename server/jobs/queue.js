const Bull = require('bull');
const { getRedis } = require('../config/redis');

let emailQueue, socialQueue, inventoryQueue, notificationQueue;

function startJobs() {
  const redis = getRedis();
  if (!redis) { console.warn('⚠️  Jobs disabled — Redis not available'); return; }

  const opts = { redis: process.env.REDIS_URL || 'redis://localhost:6379' };

  emailQueue = new Bull('email', opts);
  socialQueue = new Bull('social', opts);
  inventoryQueue = new Bull('inventory', opts);
  notificationQueue = new Bull('notification', opts);

  // Email job processor
  emailQueue.process(async (job) => {
    const { emailService } = require('./email.service');
    // Handled by email service
  });

  // Social post processor
  socialQueue.process('post', async (job) => {
    const { facebookService, instagramService, twitterService, whatsappService } = require('../services/social/platforms.service');
    const { Product, SocialPostQueue, ProductImage } = require('../models/index');
    const { claudeService } = require('../services/claude.service');

    const { productId } = job.data;
    const post = await SocialPostQueue.findOne({ where: { productId, status: 'queued' } });
    if (!post) return;

    const product = await Product.findByPk(productId, { include: [{ model: ProductImage, as: 'images', required: false }] });
    const imageUrl = product?.images?.[0]?.url;
    const { caption, hashtags } = await claudeService.generateSocialCaption(product);
    const fullCaption = `${caption}\n\n${hashtags.join(' ')}`;

    const results = {};
    for (const platform of post.platforms) {
      if (platform === 'facebook') results.facebook = await facebookService.post(fullCaption, imageUrl);
      if (platform === 'instagram') results.instagram = await instagramService.post(fullCaption, imageUrl);
      if (platform === 'twitter') results.twitter = await twitterService.post(fullCaption, imageUrl);
      if (platform === 'whatsapp') results.whatsapp = await whatsappService.postStatus(fullCaption, imageUrl);
    }

    await post.update({ status: 'posted', results });
  });

  // Inventory check — daily low stock alerts
  inventoryQueue.process(async (job) => {
    const { Product, OfficerInventory, FulfillmentOfficer } = require('../models/index');
    const { emailService } = require('../services/email.service');
    const items = await OfficerInventory.findAll({ include: [{ model: Product, as: 'product' }, { model: FulfillmentOfficer, as: 'officer' }] });
    for (const item of items) {
      const qty = item.qtyAssigned - item.qtySold - item.qtyReturned;
      if (qty <= (item.product?.lowStockThreshold || 5)) {
        await emailService.sendLowStockAlert(item.officer, item.product, qty);
      }
    }
  });

  // Schedule daily inventory check
  inventoryQueue.add({}, { repeat: { cron: '0 8 * * *' } });

  // Schedule queued social posts
  setInterval(async () => {
    const { SocialPostQueue } = require('../models/index');
    const { Op } = require('sequelize');
    const due = await SocialPostQueue.findAll({ where: { status: 'queued', scheduledAt: { [Op.lte]: new Date() } } });
    for (const post of due) {
      await socialQueue.add('post', { productId: post.productId, postId: post.id });
    }
  }, 60000);

  console.log('✅ Job queues started');
}

module.exports = { startJobs, get emailQueue() { return emailQueue; }, get socialQueue() { return socialQueue; }, get inventoryQueue() { return inventoryQueue; } };
