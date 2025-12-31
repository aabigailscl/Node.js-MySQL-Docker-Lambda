import { withTransaction } from '../../../infrastructure/db/mysql.js';

export class SearchOrdersUseCase {
  constructor({ orderRepo }) {
    this.orderRepo = orderRepo;
  }

  async execute({ status, from, to, cursor = null, limit = 10 }) {
    const filters = {
      status,
      from,
      to,
      cursor,
      limit
    };

    return withTransaction(async (conn) => {
      return this.orderRepo.search(filters, conn);
    });
  }
}
