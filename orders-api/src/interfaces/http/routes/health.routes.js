import { Router } from 'express';

export const healthRoutes = (healthController) => {
  const router = Router();

  router.get('/health', healthController);

  return router;
};
