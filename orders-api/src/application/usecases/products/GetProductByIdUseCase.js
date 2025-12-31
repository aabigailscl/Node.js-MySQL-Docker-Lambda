export class GetProductByIdUseCase {
  constructor({ productRepo }) {
    this.productRepo = productRepo;
  }

  async execute(id) {
    const product = await this.productRepo.findById(id);
    if (!product) throw new Error('Product not found');
    return product;
  }
}
