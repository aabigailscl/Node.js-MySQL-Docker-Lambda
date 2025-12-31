import { CustomerRepository } from '../../domain/repositories/CustomerRepository.js';

export class MySQLCustomerRepository extends CustomerRepository {
  constructor(db) {
    super();
    this.db = db;
  }

  async create({ name, email, phone }) {
    const [res] = await this.db.execute(
      `INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)`,
      [name, email, phone]
    );
    return { id: res.insertId, name, email, phone };
  }

  async findById(id) {
    const [rows] = await this.db.execute(
      `SELECT * FROM customers WHERE id = ? AND deleted_at IS NULL`,
      [id]
    );
    return rows[0];
  }

  async findByEmail(email) {
    const [rows] = await this.db.execute(
      `SELECT id FROM customers WHERE email = ? AND deleted_at IS NULL`,
      [email]
    );
    return rows[0];
  }

  async search({ name, limit = 10 }) {
    const conn = await this.db.getConnection();

    try {
      const limitNum = Number(limit) || 10;
      const params = [];
      let query = 'SELECT * FROM customers WHERE 1=1';

      if (name) {
        query += ' AND name LIKE ?';
        params.push(`%${name}%`);
      }

      query += ` LIMIT ${limitNum}`; // <- directamente en la query

      const [rows] = await conn.query(query, params);
      return rows;
    } finally {
      conn.release();
    }
  }

  async update(id, { name, phone }) {
    await this.db.execute(
      `UPDATE customers SET name = ?, phone = ? WHERE id = ?`,
      [name, phone, id]
    );
  }

  async softDelete(id) {
    await this.db.execute(
      `UPDATE customers SET deleted_at = NOW() WHERE id = ?`,
      [id]
    );
  }
}
