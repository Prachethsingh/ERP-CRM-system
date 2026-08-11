import { Router } from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addStockMovement,
} from '../controllers/productController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Everyone can view the product catalog
router.get('/', listProducts);
router.get('/:id', getProduct);

// Only Admin and Warehouse manage products & stock
router.post('/', authorize('ADMIN', 'WAREHOUSE'), createProduct);
router.put('/:id', authorize('ADMIN', 'WAREHOUSE'), updateProduct);
router.delete('/:id', authorize('ADMIN'), deleteProduct);

router.post('/:id/movements', authorize('ADMIN', 'WAREHOUSE'), addStockMovement);

export default router;
