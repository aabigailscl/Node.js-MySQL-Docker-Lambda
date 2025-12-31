import { withTransaction } from '../../../infrastructure/db/mysql.js';

export class GetOrderByIdUseCase {
  constructor({ orderRepo }) {
    this.orderRepo = orderRepo;
  }

  async execute(orderId) {
    if (!orderId) {
      throw new Error('orderId is required');
    }

    return withTransaction(async (conn) => {
      const order = await this.orderRepo.findById(orderId, conn);

      if (!order) {
        const error = new Error('Order not found');
        error.statusCode = 404;
        throw error;
      }

      return order;
    });
  }
}
