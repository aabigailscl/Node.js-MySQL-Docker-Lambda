import { Router } from 'express';

export const healthRoutes = (controller) => {
  const router = Router();
  router.get('/', controller);
  return router;
};
