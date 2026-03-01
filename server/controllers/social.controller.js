const { SocialPostQueue, Product } = require('../models/index');
const { facebookService, instagramService, twitterService, whatsappService, tiktokService } = require('../services/social/platforms.service');
const { claudeService } = require('../services/claude.service');

const platformMap = { facebook: facebookService, instagram: instagramService, twitter: twitterService, whatsapp: whatsappService, tiktok: tiktokService };

exports.list = async (req, res, next) => {
  try {
    const posts = await SocialPostQueue.findAll({
      include: [{ model: Product, as: 'product', attributes: ['name','price'] }],
      order: [['createdAt','DESC']],
      limit: 50
    });
    res.json(posts);
  } catch (err) { next(err); }
};

exports.postNow = async (req, res, next) => {
  try {
    const { productId, platforms, caption, imageUrl, hashtags } = req.body;
    const product = productId ? await Product.findByPk(productId) : null;

    let finalCaption = caption;
    if (!caption && product) {
      const aiCaption = await claudeService.generateSocialCaption(product);
      finalCaption = `${aiCaption.caption}\n\n${aiCaption.hashtags.join(' ')}`;
    }

    const results = {};
    for (const platform of platforms) {
      const service = platformMap[platform];
      if (service) {
        if (platform === 'whatsapp') results[platform] = await service.postStatus(finalCaption, imageUrl);
        else results[platform] = await service.post(finalCaption, imageUrl);
      }
    }

    const post = await SocialPostQueue.create({
      productId,
      scheduledBy: req.user.id,
      platforms,
      caption: finalCaption,
      imageUrl,
      hashtags: hashtags || [],
      scheduledAt: new Date(),
      status: 'posted',
      results
    });

    if (product) await product.update({ isSocialPosted: true });
    res.json({ post, results });
  } catch (err) { next(err); }
};

exports.schedule = async (req, res, next) => {
  try {
    const { productId, platforms, caption, imageUrl, scheduledAt } = req.body;
    const post = await SocialPostQueue.create({
      productId, scheduledBy: req.user.id, platforms, caption, imageUrl, scheduledAt, status: 'queued'
    });
    res.status(201).json(post);
  } catch (err) { next(err); }
};

exports.cancel = async (req, res, next) => {
  try {
    const post = await SocialPostQueue.findByPk(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    await post.destroy();
    res.json({ message: 'Post cancelled' });
  } catch (err) { next(err); }
};

exports.connectedAccounts = async (req, res, next) => {
  res.json({
    facebook: !!process.env.META_ACCESS_TOKEN,
    instagram: !!process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID,
    twitter: !!process.env.TWITTER_API_KEY,
    whatsapp: !!process.env.WHATSAPP_ACCESS_TOKEN,
    tiktok: !!process.env.TIKTOK_CLIENT_KEY
  });
};
