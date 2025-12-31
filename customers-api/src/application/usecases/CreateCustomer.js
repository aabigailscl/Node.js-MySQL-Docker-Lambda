export class CreateCustomer {
  constructor(customerRepository) {
    this.customerRepository = customerRepository;
  }

  async execute(data) {
    const exists = await this.customerRepository.findByEmail(data.email);
    if (exists) {
      throw new Error('Email already exists');
    }

    return this.customerRepository.create(data);
  }
}
