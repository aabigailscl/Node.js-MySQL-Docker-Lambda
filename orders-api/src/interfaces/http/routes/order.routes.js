import { Router } from 'express';

export const orderRoutes = ({
  createOrderController,
  getOrderByIdController,
  searchOrdersController,
  confirmOrderController,
  cancelOrderController
}) => {
  const router = Router();

  router.post('/orders', createOrderController);

  router.get('/orders/:id', getOrderByIdController);

  router.get('/orders', searchOrdersController);

  router.post('/orders/:id/confirm', confirmOrderController);

  router.post('/orders/:id/cancel', cancelOrderController);

  return router;
};
