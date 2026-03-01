const { Complaint, ComplaintMessage, User, Order } = require('../models/index');
const { claudeService } = require('../services/claude.service');
const { emailService } = require('../services/email.service');
const { paginate } = require('../utils/paginate');

exports.create = async (req, res, next) => {
  try {
    const { orderId, type, subject, description } = req.body;
    const complaint = await Complaint.create({ userId: req.user.id, orderId, type, subject, description });

    // AI triage
    const aiResult = await claudeService.triageComplaint(complaint);
    await complaint.update({ aiSummary: aiResult.summary, aiSuggestedResolution: aiResult.resolution, priority: aiResult.priority });

    // First message
    await ComplaintMessage.create({ complaintId: complaint.id, userId: req.user.id, message: description });

    await emailService.sendComplaintAcknowledgement(req.user, complaint);
    res.status(201).json(complaint);
  } catch (err) { next(err); }
};

exports.myComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.findAll({
      where: { userId: req.user.id },
      include: [{ model: ComplaintMessage, as: 'messages', limit: 1, order: [['createdAt','DESC']] }],
      order: [['createdAt','DESC']]
    });
    res.json(complaints);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const where = { id: req.params.id };
    if (req.user.role === 'customer') where.userId = req.user.id;
    const complaint = await Complaint.findOne({
      where,
      include: [
        { model: ComplaintMessage, as: 'messages', include: [{ model: User, as: 'author', attributes: ['firstName','lastName','role'] }] },
        { model: Order, as: 'order' }
      ]
    });
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    res.json(complaint);
  } catch (err) { next(err); }
};

exports.addMessage = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByPk(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    const msg = await ComplaintMessage.create({
      complaintId: complaint.id,
      userId: req.user.id,
      message: req.body.message,
      isInternal: req.body.isInternal || false
    });
    if (complaint.status === 'awaiting_customer') await complaint.update({ status: 'in_progress' });
    res.status(201).json(msg);
  } catch (err) { next(err); }
};

exports.adminList = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, priority } = req.query;
    const where = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    const result = await paginate(Complaint, {
      where,
      include: [{ model: User, as: 'customer', attributes: ['firstName','lastName','email'] }],
      order: [['priority','DESC'],['createdAt','DESC']]
    }, page, limit);
    res.json(result);
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByPk(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    const update = { status: req.body.status };
    if (req.body.status === 'resolved') update.resolvedAt = new Date();
    await complaint.update(update);
    res.json(complaint);
  } catch (err) { next(err); }
};

exports.assign = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByPk(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    await complaint.update({ assignedTo: req.body.adminId, status: 'in_progress' });
    res.json(complaint);
  } catch (err) { next(err); }
};

exports.aiSuggestResolution = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByPk(req.params.id, {
      include: [{ model: ComplaintMessage, as: 'messages' }]
    });
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    const result = await claudeService.suggestResolution(complaint);
    await complaint.update({ aiSuggestedResolution: result.resolution });
    res.json(result);
  } catch (err) { next(err); }
};
