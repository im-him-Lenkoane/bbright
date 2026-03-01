const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const claudeService = {
  async triageComplaint(complaint) {
    try {
      const msg = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: `You are a customer service AI for Brave & Bright Co., a baby store. Analyse this complaint and respond in JSON only.
Complaint type: ${complaint.type}
Subject: ${complaint.subject}
Description: ${complaint.description}

Respond with JSON: { "summary": "...", "priority": "low|medium|high|urgent", "resolution": "suggested resolution", "sentiment": "positive|neutral|negative|angry" }`
        }]
      });
      return JSON.parse(msg.content[0].text);
    } catch (err) {
      console.error('Claude complaint triage error:', err.message);
      return { summary: complaint.description, priority: 'medium', resolution: 'Please review this complaint manually.', sentiment: 'neutral' };
    }
  },

  async suggestResolution(complaint) {
    try {
      const messages = complaint.messages?.map(m => `${m.isAI ? 'AI' : m.author?.role}: ${m.message}`).join('\n') || '';
      const msg = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 600,
        messages: [{
          role: 'user',
          content: `Baby store complaint thread:
Type: ${complaint.type}
Thread: ${messages}

Suggest a professional, empathetic resolution. Consider: refund, replacement, discount, apology. Respond in JSON: { "resolution": "...", "actions": ["action1","action2"], "responseTemplate": "Dear customer..." }`
        }]
      });
      return JSON.parse(msg.content[0].text);
    } catch (err) {
      console.error('Claude resolution error:', err.message);
      return { resolution: 'Manual review required', actions: [], responseTemplate: '' };
    }
  },

  async analyseProductSuggestion(description, imageUrl, existingProducts = []) {
    try {
      const productList = existingProducts.slice(0, 20).map(p => `- ${p.name} (${p.id})`).join('\n');
      const msg = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 800,
        messages: [{
          role: 'user',
          content: `A customer is suggesting a product for our baby store. Analyse and respond in JSON only.
Customer description: "${description}"
${imageUrl ? `Image URL: ${imageUrl}` : ''}

Our current products:
${productList || 'No products to compare'}

Respond with JSON: {
  "category": "suggested category",
  "productName": "suggested product name",
  "matchedProducts": [{"id": "...", "name": "...", "similarity": 0.9}],
  "isNewProduct": true,
  "searchTerms": ["term1","term2"],
  "estimatedPrice": "price range in ZAR",
  "summary": "brief analysis"
}`
        }]
      });
      return JSON.parse(msg.content[0].text);
    } catch (err) {
      console.error('Claude suggestion analysis error:', err.message);
      return { category: 'General', productName: description, matchedProducts: [], isNewProduct: true, searchTerms: [description], summary: 'Manual review needed' };
    }
  },

  async generateSocialCaption(product) {
    try {
      const msg = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 400,
        messages: [{
          role: 'user',
          content: `Write a social media caption for this baby store product. Keep it fun, warm, and parent-friendly. Include 3-5 relevant hashtags.
Product: ${product.name}
Description: ${product.description || ''}
Price: R${product.price}
Category: ${product.category?.name || ''}

Respond in JSON: { "caption": "...", "hashtags": ["#tag1","#tag2"] }`
        }]
      });
      return JSON.parse(msg.content[0].text);
    } catch (err) {
      console.error('Claude social caption error:', err.message);
      return { caption: `✨ New arrival: ${product.name}! Shop now at Brave & Bright Co. 💛`, hashtags: ['#BraveAndBright','#BabyStore','#BabyShopping'] };
    }
  }
};

module.exports = { claudeService };
