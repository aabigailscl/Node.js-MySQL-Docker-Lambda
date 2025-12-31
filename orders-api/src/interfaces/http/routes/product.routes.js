import { Router } from 'express';

export const productRoutes = (controllers) => {
  const router = Router();

  router.post('/products', controllers.create);
  router.patch('/products/:id', controllers.update);
  router.get('/products/:id', controllers.getById);
  router.get('/products', controllers.search);

  return router;
};
