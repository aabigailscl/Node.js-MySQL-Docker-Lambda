export class ConfirmOrderUseCase {
  constructor({ orderRepo, productRepo, idempotencyRepo, db }) {
    this.orderRepo = orderRepo;
    this.productRepo = productRepo;
    this.idempotencyRepo = idempotencyRepo;
    this.db = db;
  }

  async execute({ orderId, idempotencyKey }) {
    const conn = await this.db.getConnection();
    try {
      await conn.beginTransaction();

      const [existing] = await conn.query(
        'SELECT * FROM order_confirmations WHERE order_id = ? AND idempotency_key = ?',
        [orderId, idempotencyKey]
      );

      if (existing.length > 0) {
        const order = await this.orderRepo.findById(orderId, conn);
        await conn.commit();
        return order;
      }

      const order = await this.orderRepo.findById(orderId, conn);
      if (!order || !order.items?.length) {
        throw new Error('Order not found or has no items');
      }

      const itemsWithTotals = [];
      let totalCents = 0;
      for (const item of order.items) {
        const product = await this.productRepo.findById(item.product_id, conn);
        if (item.qty > product.stock) {
          throw new Error(`Not enough stock for product ${product.id}`);
        }
        const subtotal_cents = item.qty * product.price_cents;
        totalCents += subtotal_cents;
        itemsWithTotals.push({
          product_id: item.product_id,
          qty: item.qty,
          unit_price_cents: product.price_cents,
          subtotal_cents
        });

        await this.productRepo.decreaseStock(product.id, item.qty, conn);
      }

      await conn.query(
        'UPDATE orders SET status = ?, total_cents = ? WHERE id = ?',
        ['CONFIRMED', totalCents, orderId]
      );

      await conn.query(
        'INSERT INTO order_confirmations (order_id, idempotency_key) VALUES (?, ?)',
        [orderId, idempotencyKey]
      );

      await conn.commit();

      return {
        id: order.id,
        status: 'CONFIRMED',
        total_cents: totalCents,
        items: itemsWithTotals
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}
