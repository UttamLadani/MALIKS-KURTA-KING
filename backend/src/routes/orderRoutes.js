import { Router } from 'express';
import { authJwtGuard } from '../middleware/authJwtGuard.js';
import { getCustomerOrders, placeOrder } from '../controllers/orderController.js';

const router = Router();

router.use(authJwtGuard);
router.get('/', getCustomerOrders);
router.post('/', placeOrder);

export default router;
