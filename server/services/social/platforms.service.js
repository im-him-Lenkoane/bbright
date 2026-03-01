const axios = require('axios');

// Facebook + Instagram via Meta Graph API
const facebookService = {
  async post(caption, imageUrl) {
    try {
      // Upload photo
      const photoRes = await axios.post(`https://graph.facebook.com/${process.env.META_PAGE_ID}/photos`, {
        url: imageUrl,
        caption,
        access_token: process.env.META_ACCESS_TOKEN,
        published: true
      });
      return { success: true, postId: photoRes.data.id };
    } catch (err) {
      return { success: false, error: err.response?.data?.error?.message || err.message };
    }
  }
};

const instagramService = {
  async post(caption, imageUrl) {
    try {
      // Step 1: Create container
      const containerRes = await axios.post(
        `https://graph.facebook.com/${process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID}/media`,
        { image_url: imageUrl, caption, access_token: process.env.META_ACCESS_TOKEN }
      );
      // Step 2: Publish
      await axios.post(
        `https://graph.facebook.com/${process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID}/media_publish`,
        { creation_id: containerRes.data.id, access_token: process.env.META_ACCESS_TOKEN }
      );
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error?.message || err.message };
    }
  }
};

const twitterService = {
  async post(caption, imageUrl) {
    try {
      const { TwitterApi } = require('twitter-api-v2');
      const client = new TwitterApi({
        appKey: process.env.TWITTER_API_KEY,
        appSecret: process.env.TWITTER_API_SECRET,
        accessToken: process.env.TWITTER_ACCESS_TOKEN,
        accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET
      });
      // Download image and upload to Twitter
      const imgRes = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      const mediaId = await client.v1.uploadMedia(Buffer.from(imgRes.data), { mimeType: 'image/jpeg' });
      const tweet = await client.v2.tweet({ text: caption.slice(0, 280), media: { media_ids: [mediaId] } });
      return { success: true, tweetId: tweet.data.id };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
};

const whatsappService = {
  async postStatus(caption, imageUrl) {
    try {
      // WhatsApp Business Cloud API — send to channel/broadcast
      const res = await axios.post(
        `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          messaging_product: 'whatsapp',
          to: 'status',
          type: 'image',
          image: { link: imageUrl, caption }
        },
        { headers: { Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}` } }
      );
      return { success: true, messageId: res.data.messages?.[0]?.id };
    } catch (err) {
      return { success: false, error: err.response?.data?.error?.message || err.message };
    }
  }
};

const tiktokService = {
  async post(caption, videoUrl) {
    try {
      // TikTok Content Posting API
      const res = await axios.post('https://open.tiktokapis.com/v2/post/publish/video/init/', {
        post_info: {
          title: caption.slice(0, 150),
          privacy_level: 'PUBLIC_TO_EVERYONE',
          disable_duet: false,
          disable_comment: false
        },
        source_info: { source: 'PULL_FROM_URL', video_url: videoUrl }
      }, {
        headers: { Authorization: `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}`, 'Content-Type': 'application/json; charset=UTF-8' }
      });
      return { success: true, publishId: res.data.data?.publish_id };
    } catch (err) {
      return { success: false, error: err.response?.data?.error?.message || err.message };
    }
  }
};

module.exports = { facebookService, instagramService, twitterService, whatsappService, tiktokService };
