const { AppError } = require('../utils/errors');
const reimbursementRepository = require('../repositories/reimbursementRepository');
const userRepository = require('../repositories/userRepository');
const assignmentRepository = require('../repositories/assignmentRepository');

async function createReimbursement({ employeeId, title, description, amount }) {
  if (!title || !description || amount === undefined || amount === null) {
    throw new AppError('Missing required fields', 400);
  }
  if (typeof title !== 'string' || typeof description !== 'string' || typeof amount !== 'number' || amount <= 0) {
    throw new AppError('Invalid reimbursement input', 400);
  }
  return reimbursementRepository.createReimbursement({ employeeId, title, description, amount });
}

async function updateReimbursement({ actor, reimbursementId, status }) {
  const reimbursement = await reimbursementRepository.getReimbursementById(reimbursementId);
  if (!reimbursement) {
    throw new AppError('Reimbursement not found', 404);
  }
  if (actor.role === 'EMP') {
    throw new AppError('Forbidden', 403);
  }
  if (actor.role === 'RM') {
    if (reimbursement.employee_id === actor.id) {
      throw new AppError('Cannot approve your own reimbursement', 403);
    }
    const assignment = await assignmentRepository.getAssignmentByEmployee(reimbursement.employee_id);
    if (!assignment || assignment.manager_id !== actor.id) {
      throw new AppError('Forbidden', 403);
    }
    if (reimbursement.status !== 'PENDING' || reimbursement.rm_approved) {
      throw new AppError('Reimbursement not pending for RM review', 400);
    }
    const updates = {
      status: status === 'REJECTED' ? 'REJECTED' : 'PENDING',
      rm_approved: status === 'APPROVED',
      rm_approver_id: actor.id,
    };
    if (status === 'REJECTED') {
      updates.status = 'REJECTED';
      updates.rm_approved = false;
    } else {
      updates.status = reimbursement.ape_approved ? 'APPROVED' : 'PENDING';
      updates.rm_approved = true;
    }
    return reimbursementRepository.updateReimbursement(reimbursementId, updates);
  }
  if (actor.role === 'APE') {
    if (!reimbursement.rm_approved) {
      throw new AppError('Reimbursement not approved at RM level yet', 400);
    }
    if (reimbursement.ape_approved || reimbursement.status === 'REJECTED') {
      throw new AppError('Reimbursement not pending for APE review', 400);
    }
    const updates = {
      status: status === 'REJECTED' ? 'REJECTED' : 'PENDING',
      ape_approved: status === 'APPROVED',
      ape_approver_id: actor.id,
    };
    if (status === 'REJECTED') {
      updates.status = 'REJECTED';
      updates.ape_approved = false;
    } else {
      updates.status = reimbursement.rm_approved ? 'APPROVED' : 'PENDING';
      updates.ape_approved = true;
    }
    return reimbursementRepository.updateReimbursement(reimbursementId, updates);
  }
  if (actor.role === 'CFO') {
    const updates = {
      status: status === 'REJECTED' ? 'REJECTED' : 'PENDING',
      rm_approved: reimbursement.rm_approved || status === 'APPROVED',
      ape_approved: reimbursement.ape_approved || status === 'APPROVED',
      rm_approver_id: reimbursement.rm_approver_id || actor.id,
      ape_approver_id: reimbursement.ape_approver_id || actor.id,
    };
    if (status === 'REJECTED') {
      updates.status = 'REJECTED';
      updates.rm_approved = false;
      updates.ape_approved = false;
    } else {
      updates.status = 'APPROVED';
      updates.rm_approved = true;
      updates.ape_approved = true;
    }
    return reimbursementRepository.updateReimbursement(reimbursementId, updates);
  }
  throw new AppError('Forbidden', 403);
}

async function listReimbursementsForViewer(viewer) {
  if (viewer.role === 'EMP') {
    return reimbursementRepository.listReimbursementsForEmployee(viewer.id);
  }
  if (viewer.role === 'RM') {
    return reimbursementRepository.listPendingForManager(viewer.id);
  }
  if (viewer.role === 'APE') {
    return reimbursementRepository.listPendingForApe();
  }
  if (viewer.role === 'CFO') {
    return reimbursementRepository.listApprovedByApe();
  }
  return [];
}

async function listReimbursementsForEmployeeSubordinate(requester, targetUserId) {
  if (requester.role !== 'RM') {
    throw new AppError('Forbidden', 403);
  }
  const targetUser = await userRepository.getUserById(targetUserId);
  if (!targetUser || targetUser.role !== 'EMP') {
    throw new AppError('Not found', 404);
  }
  const assignment = await assignmentRepository.getAssignmentByEmployee(targetUserId);
  if (!assignment || assignment.manager_id !== requester.id) {
    throw new AppError('Forbidden', 404);
  }
  return reimbursementRepository.listReimbursementsForEmployee(targetUserId);
}

module.exports = {
  createReimbursement,
  updateReimbursement,
  listReimbursementsForViewer,
  listReimbursementsForEmployeeSubordinate,
};
