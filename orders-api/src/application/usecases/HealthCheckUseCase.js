export class HealthCheckUseCase {
  constructor({ db }) {
    this.db = db;
  }

  async execute() {
    await this.db.query('SELECT 1');
    return { status: 'ok' };
  }
}
