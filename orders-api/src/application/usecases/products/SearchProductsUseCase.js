export class SearchProductsUseCase {
  constructor({ productRepo }) {
    this.productRepo = productRepo;
  }

  async execute(query) {
    return await this.productRepo.search(query);
  }
}
