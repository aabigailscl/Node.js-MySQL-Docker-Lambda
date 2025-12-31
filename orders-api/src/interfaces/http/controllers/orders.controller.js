import { ConfirmOrderUseCase } from '../../../application/usecases/orders/ConfirmOrderUseCase.js';
import { db } from '../../../infrastructure/db/mysql.js';

const confirmOrderUseCase = new ConfirmOrderUseCase(db);

export const createOrderController = (useCase) => {
  return async (req, res) => {
    try {
      const result = await useCase.execute(req.body);
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({
        error: error.message
      });
    }
  };
};

export const getOrderByIdController = (useCase) => {
  return async (req, res) => {
    try {
      const result = await useCase.execute(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(404).json({
        error: error.message
      });
    }
  };
};

export const searchOrdersController = (useCase) => {
  return async (req, res) => {
    try {
      const result = await useCase.execute({
        status: req.query.status,
        from: req.query.from,
        to: req.query.to,
        cursor: req.query.cursor,
        limit: req.query.limit
      });

      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        error: error.message
      });
    }
  };
};

export const confirmOrderController = (useCase) => {
  return async (req, res) => {
    try {
      const result = await useCase.execute({
        orderId: req.params.id,
        idempotencyKey: req.header('X-Idempotency-Key')
      });

      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        error: error.message
      });
    }
  };
};

export const cancelOrderController = (useCase) => {
  return async (req, res) => {
    try {
      const result = await useCase.execute(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        error: error.message
      });
    }
  };
};
