const reimbursementService = require('../services/reimbursementService');

async function createReimbursement(req, res, next) {
  try {
    const reimbursement = await reimbursementService.createReimbursement({ employeeId: req.user.id, title: req.body.title, description: req.body.description, amount: Number(req.body.amount) });
    res.status(201).json({ status: 'success', data: { reimbursement } });
  } catch (error) {
    next(error);
  }
}

async function updateReimbursement(req, res, next) {
  try {
    const reimbursementId = req.body.reimbursementId || req.body.id || req.body.userId;
    const reimbursement = await reimbursementService.updateReimbursement({ actor: req.user, reimbursementId, status: req.body.status });
    res.json({ status: 'success', data: { reimbursement } });
  } catch (error) {
    next(error);
  }
}

async function listReimbursements(req, res, next) {
  try {
    const reimbursements = await reimbursementService.listReimbursementsForViewer(req.user);
    res.json({ status: 'success', data: { reimbursements: reimbursements.map((item) => ({ title: item.title, description: item.description, amount: item.amount, status: item.status })) } });
  } catch (error) {
    next(error);
  }
}

async function listReimbursementsForUser(req, res, next) {
  try {
    const reimbursements = await reimbursementService.listReimbursementsForEmployeeSubordinate(req.user, req.params.userId);
    res.json({ status: 'success', data: { reimbursements: reimbursements.map((item) => ({ title: item.title, description: item.description, amount: item.amount, status: item.status })) } });
  } catch (error) {
    next(error);
  }
}

module.exports = { createReimbursement, updateReimbursement, listReimbursements, listReimbursementsForUser };
