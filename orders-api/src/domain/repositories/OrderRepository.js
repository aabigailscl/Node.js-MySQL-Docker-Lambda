export class OrderRepository {
  async create(order, items, tx) {
    throw new Error('Not implemented');
  }

  async findById(id) {
    throw new Error('Not implemented');
  }

  async findWithItems(id) {
    throw new Error('Not implemented');
  }

  async updateStatus(id, status, tx) {
    throw new Error('Not implemented');
  }
}
