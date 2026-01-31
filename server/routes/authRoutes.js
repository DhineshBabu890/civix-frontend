import express from 'express';
import { register, login, forgotPassword, verifyResetCode, resetPassword, updateProfile, changePassword, verifyRegistration } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/verify-registration', verifyRegistration);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/verify-code', verifyResetCode);
router.post('/reset-password', resetPassword);
router.put('/update-profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

export default router;
