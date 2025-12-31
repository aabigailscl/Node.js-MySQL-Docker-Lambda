export class CreateProductUseCase {
  constructor({ productRepo, db }) {
    this.productRepo = productRepo;
    this.db = db;
  }

  async execute(productData) {
    const conn = await this.db.getConnection();
    try {
      const result = await this.productRepo.create(productData, conn);
      return result;
    } finally {
      conn.release();
    }
  }
}