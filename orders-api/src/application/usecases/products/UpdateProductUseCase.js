import { withTransaction } from '../../../infrastructure/db/mysql.js';

export class UpdateProductUseCase {
  constructor({ productRepo }) {
    this.productRepo = productRepo;
  }

  async execute(id, data) {
    return withTransaction(async (conn) => {
      await this.productRepo.update(id, data, conn);
      return { id };
    });
  }
}
