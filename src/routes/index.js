const express = require('express');
const onboardingController = require('../controllers/onboardingController');
const roleController = require('../controllers/roleController');
const employeeController = require('../controllers/employeeController');
const reimbursementController = require('../controllers/reimbursementController');
const { authMiddleware } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

const router = express.Router();

router.post('/rest/onboardings/register', onboardingController.register);
router.post('/rest/onboardings/login', onboardingController.login);
router.post('/rest/onboardings/logout', onboardingController.logout);

router.post('/rest/roles/assign', authMiddleware, roleCheck(['CFO']), roleController.assignRole);
router.get('/rest/employees', authMiddleware, roleCheck(['RM', 'APE', 'CFO']), employeeController.listEmployees);
router.post('/rest/employees/assign', authMiddleware, roleCheck(['CFO']), employeeController.assignEmployee);
router.delete('/rest/employees/assign', authMiddleware, roleCheck(['CFO']), employeeController.deleteAssignment);

router.post('/rest/reimbursements', authMiddleware, roleCheck(['EMP']), reimbursementController.createReimbursement);
router.patch('/rest/reimbursements', authMiddleware, roleCheck(['RM', 'APE', 'CFO']), reimbursementController.updateReimbursement);
router.get('/rest/reimbursements', authMiddleware, roleCheck(['EMP', 'RM', 'APE', 'CFO']), reimbursementController.listReimbursements);
router.get('/rest/reimbursements/:userId', authMiddleware, roleCheck(['RM']), reimbursementController.listReimbursementsForUser);

module.exports = router;
