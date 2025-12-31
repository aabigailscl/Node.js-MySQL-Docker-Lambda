export class IdempotencyRepositoryMySQL {
  async find(idempotencyKey, conn) {
    const [rows] = await conn.query(
      `
      SELECT *
      FROM idempotency_keys
      WHERE idempotency_key = ?
        AND expires_at > NOW()
      LIMIT 1
      `,
      [idempotencyKey]
    );

    return rows[0];
  }

  async save(
    { key, targetType, targetId, status, response, expiresAt },
    conn
  ) {
    await conn.query(
      `
      INSERT INTO idempotency_keys (
        idempotency_key,
        target_type,
        target_id,
        status,
        response_body,
        expires_at
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        key,
        targetType,
        targetId,
        status,
        JSON.stringify(response),
        expiresAt
      ]
    );
  }
}
