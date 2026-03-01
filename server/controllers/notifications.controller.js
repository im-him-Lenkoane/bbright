// notifications.controller.js — exported from this file
const { Notification } = require('../models/index');

const notifCtrl = {
  list: async (req, res, next) => {
    try { const n = await Notification.findAll({ where: { userId: req.user.id }, order: [['createdAt','DESC']], limit: 50 }); res.json(n); } catch(e){next(e);}
  },
  markRead: async (req, res, next) => {
    try { await Notification.update({ isRead: true, readAt: new Date() }, { where: { id: req.params.id, userId: req.user.id } }); res.json({ ok: true }); } catch(e){next(e);}
  },
  markAllRead: async (req, res, next) => {
    try { await Notification.update({ isRead: true, readAt: new Date() }, { where: { userId: req.user.id } }); res.json({ ok: true }); } catch(e){next(e);}
  },
  remove: async (req, res, next) => {
    try { await Notification.destroy({ where: { id: req.params.id, userId: req.user.id } }); res.json({ ok: true }); } catch(e){next(e);}
  }
};

module.exports = notifCtrl;
