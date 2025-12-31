import { ProductRepositoryMySQL } from '../repositories/ProductRepositoryMySQL.js';

export class OrderRepositoryMySQL {
  constructor({ db, productRepo }) {
    this.db = db;
    this.productRepo = productRepo;
  }

  async create({ customer_id, items }) {
    const conn = await this.db.getConnection();
    try {
      await conn.beginTransaction();

      let total_cents = 0;
      const itemsWithPrice = [];

      for (const item of items) {
        const product = await this.productRepo.findById(item.product_id, conn);
        if (!product) throw new Error(`Product ${item.product_id} not found`);

        const subtotal_cents = product.price_cents * item.qty;
        total_cents += subtotal_cents;

        itemsWithPrice.push({
          product_id: item.product_id,
          qty: item.qty,
          unit_price_cents: product.price_cents,
          subtotal_cents,
        });
      }

      const [orderResult] = await conn.query(
        'INSERT INTO orders (customer_id, total_cents, status) VALUES (?, ?, ?)',
        [customer_id, total_cents, 'PENDING']
      );
      const orderId = orderResult.insertId;

      for (const item of itemsWithPrice) {
        await conn.query(
          'INSERT INTO order_items (order_id, product_id, qty, unit_price_cents, subtotal_cents) VALUES (?, ?, ?, ?, ?)',
          [orderId, item.product_id, item.qty, item.unit_price_cents, item.subtotal_cents]
        );
      }

      await conn.commit();

      return {
        id: orderId,
        customer_id,
        total_cents,
        status: 'PENDING',
        items: itemsWithPrice
      };

    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async confirmOrder(orderId) {
    const conn = await this.db.getConnection();
    try {
      const [orders] = await conn.query('SELECT * FROM orders WHERE id = ?', [orderId]);
      if (!orders.length) throw new Error('Order not found');

      const [items] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
      if (!items.length) throw new Error('Order has no items');

      await conn.query('UPDATE orders SET status = ? WHERE id = ?', ['CONFIRMED', orderId]);

      return {
        id: orderId,
        status: 'CONFIRMED',
        items
      };
    } finally {
      conn.release();
    }
  }

  async createItem({ order_id, product_id, qty, unit_price_cents, subtotal_cents }, conn) {
    await conn.query(
      `
      INSERT INTO order_items (
        order_id,
        product_id,
        qty,
        unit_price_cents,
        subtotal_cents
      ) VALUES (?, ?, ?, ?, ?)
      `,
      [order_id, product_id, qty, unit_price_cents, subtotal_cents]
    );
  }

  async findById(id, conn) {
    const [rows] = await conn.query('SELECT * FROM orders WHERE id = ?', [id]);
    const order = rows[0];
    if (!order) return null;

    const [items] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
    order.items = items;

    return order;
  }

  async findItems(orderId, conn) {
    const [rows] = await conn.query(
      'SELECT * FROM order_items WHERE order_id = ?',
      [orderId]
    );
    return rows;
  }

  async updateStatus(orderId, status, conn) {
    await conn.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, orderId]
    );
  }

  
  async search({ status, from, to, cursor = 0, limit = 10 }, conn) {
    const queryParams = [];
    let query = 'SELECT * FROM orders WHERE 1=1';

    if (status) {
      query += ' AND status = ?';
      queryParams.push(status.toUpperCase());
    }

    if (from) {
      query += ' AND created_at >= ?';
      queryParams.push(from);
    }

    if (to) {
      query += ' AND created_at <= ?';
      queryParams.push(to);
    }

    if (cursor) {
      query += ' AND id > ?';
      queryParams.push(Number(cursor)); // también convertir cursor a número
    }

    query += ' ORDER BY id ASC LIMIT ?';
    queryParams.push(Number(limit)); // convertir limit a número

    const [orders] = await conn.query(query, queryParams);

    for (const order of orders) {
      const [items] = await conn.query(
        'SELECT * FROM order_items WHERE order_id = ?',
        [order.id]
      );
      order.items = items;
    }

    return orders;
  }

}
