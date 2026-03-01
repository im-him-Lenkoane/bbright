// payments.routes.js
const express = require('express');
const r1 = express.Router();
const pCtrl = require('../controllers/payments.controller');
const { authenticate } = require('../middleware/auth.middleware');
r1.post('/initiate',   authenticate, pCtrl.initiate);
r1.post('/verify',     pCtrl.verify);
r1.post('/webhook/payfast',  pCtrl.payfastWebhook);
r1.post('/webhook/ozow',     pCtrl.ozowWebhook);
module.exports = r1;
