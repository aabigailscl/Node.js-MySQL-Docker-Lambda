export class ProductRepositoryMySQL {
  async create({ sku, name, priceCents, stock }, conn) {
    const [result] = await conn.query(
      `INSERT INTO products (sku, name, price_cents, stock)
       VALUES (?, ?, ?, ?)`,
      [sku, name, priceCents, stock]
    );

    return { id: result.insertId };
  }
  

  async update(id, { priceCents, stock }, conn) {
    await conn.query(
      `UPDATE products
       SET price_cents = COALESCE(?, price_cents),
           stock = COALESCE(?, stock)
       WHERE id = ?`,
      [priceCents, stock, id]
    );
  }

  async findById(id, conn) {
    const [rows] = await conn.query(
      `SELECT id, sku, name, price_cents, stock
       FROM products WHERE id = ?`,
      [id]
    );
    return rows[0];
  }

  async search({ search, cursor = 0, limit = 10 }, conn) {
    const [rows] = await conn.query(
      `SELECT id, sku, name, price_cents, stock
       FROM products
       WHERE (? IS NULL OR name LIKE ?)
         AND id > ?
       ORDER BY id
       LIMIT ?`,
      [search, `%${search}%`, cursor, limit + 1]
    );

    const hasNext = rows.length > limit;
    if (hasNext) rows.pop();

    return {
      data: rows,
      nextCursor: hasNext ? rows[rows.length - 1].id : null
    };
  }

  async increaseStock(id, qty, conn) {
    await conn.query(
      `UPDATE products SET stock = stock + ? WHERE id = ?`,
      [qty, id]
    );
  }

  async decreaseStock(id, qty, conn) {
    const [result] = await conn.query(
      `UPDATE products
       SET stock = stock - ?
       WHERE id = ? AND stock >= ?`,
      [qty, id, qty]
    );

    if (result.affectedRows === 0) {
      throw new Error('Insufficient stock');
    }
  }
}
