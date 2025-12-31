export class OrdersService {
  constructor({ orderRepo, db }) {
    this.orderRepo = orderRepo;
    this.db = db;
  }

  async createOrder({ customer_id, items }) {
    const conn = await this.db.getConnection();

    try {
      await conn.beginTransaction();

      const total_cents = items.reduce(
        (sum, i) => sum + i.qty * i.unit_price_cents,
        0
      );

      const orderId = await this.orderRepo.create(
        {
          customer_id,
          status: 'CREATED',
          total_cents
        },
        conn
      );

      for (const item of items) {
        await this.orderRepo.createItem(
          {
            order_id: orderId,
            product_id: item.product_id,
            qty: item.qty,
            unit_price_cents: item.unit_price_cents,
            subtotal_cents: item.qty * item.unit_price_cents
          },
          conn
        );
      }

      await conn.commit();
      return orderId;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}
