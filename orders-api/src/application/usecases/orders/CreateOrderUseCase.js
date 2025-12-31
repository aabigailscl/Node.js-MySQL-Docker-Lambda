export class CreateOrderUseCase {
  constructor({ orderRepo, productRepo }) {
    this.orderRepo = orderRepo;
    this.productRepo = productRepo;
  }

  async execute({ customer_id, items }) {
    const conn = await this.orderRepo.db.getConnection();
    try {
      await conn.beginTransaction();

      const order = await this.orderRepo.create({ customer_id, items }, conn);

      await conn.commit();
      return order;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}
