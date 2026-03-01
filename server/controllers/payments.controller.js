const { Payment, Order } = require('../models/index');
const axios = require('axios');
const crypto = require('crypto');

exports.initiate = async (req, res, next) => {
  try {
    const { orderId, method } = req.body;
    const order = await Order.findByPk(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    if (method === 'payfast') {
      const params = {
        merchant_id: process.env.PAYFAST_MERCHANT_ID,
        merchant_key: process.env.PAYFAST_MERCHANT_KEY,
        return_url: `${process.env.CLIENT_URL}/order/success?orderId=${orderId}`,
        cancel_url: `${process.env.CLIENT_URL}/checkout`,
        notify_url: `${process.env.CLIENT_URL}/api/payments/webhook/payfast`,
        amount: parseFloat(order.total).toFixed(2),
        item_name: `Brave & Bright Order ${order.orderNumber}`,
        email_address: req.user.email
      };
      const sandbox = process.env.PAYFAST_SANDBOX === 'true';
      const baseUrl = sandbox ? 'https://sandbox.payfast.co.za' : 'https://www.payfast.co.za';
      const queryString = Object.entries(params).map(([k,v]) => `${k}=${encodeURIComponent(v)}`).join('&');
      return res.json({ redirectUrl: `${baseUrl}/eng/process?${queryString}` });
    }

    if (method === 'ozow') {
      return res.json({ redirectUrl: `https://pay.ozow.com/mock?amount=${order.total}&reference=${order.orderNumber}` });
    }

    res.json({ message: 'Payment method initiated', orderId });
  } catch(err){next(err);}
};

exports.verify = async (req, res, next) => {
  try {
    const { orderId, status } = req.body;
    const payment = await Payment.findOne({ where: { orderId } });
    if (payment) await payment.update({ status: status === 'success' ? 'completed' : 'failed', paidAt: status === 'success' ? new Date() : null });
    if (status === 'success') await Order.update({ status: 'confirmed' }, { where: { id: orderId } });
    res.json({ verified: true });
  } catch(err){next(err);}
};

exports.payfastWebhook = async (req, res, next) => {
  try {
    const { m_payment_id, payment_status } = req.body;
    if (payment_status === 'COMPLETE') {
      await Payment.update({ status: 'completed', paidAt: new Date() }, { where: { gatewayRef: m_payment_id } });
    }
    res.send('OK');
  } catch(err){next(err);}
};

exports.ozowWebhook = async (req, res, next) => {
  try {
    res.send('OK');
  } catch(err){next(err);}
};
