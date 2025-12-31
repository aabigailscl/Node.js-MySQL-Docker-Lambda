import { withTransaction } from '../../../infrastructure/db/mysql.js';

export class CancelOrderUseCase {
  constructor({ orderRepo, productRepo }) {
    this.orderRepo = orderRepo;
    this.productRepo = productRepo;
  }

  async execute(orderId) {
    return withTransaction(async (conn) => {
      const order = await this.orderRepo.findById(orderId, conn);

      if (!order) {
        throw new Error('Order not found');
      }

      if (order.status === 'CANCELED') {
        throw new Error('Order already canceled');
      }

      if (order.status === 'CONFIRMED') {
        const createdAt = new Date(order.created_at);
        const diffMinutes =
          (Date.now() - createdAt.getTime()) / 60000;

        if (diffMinutes > 10) {
          throw new Error(
            'Confirmed orders can only be canceled within 10 minutes'
          );
        }
      }

      const items = await this.orderRepo.findItems(orderId, conn);

      for (const item of items) {
        await this.productRepo.increaseStock(
          item.product_id,
          item.qty,
          conn
        );
      }

      await this.orderRepo.updateStatus(orderId, 'CANCELED', conn);

      return {
        id: orderId,
        status: 'CANCELED'
      };
    });
  }
}
