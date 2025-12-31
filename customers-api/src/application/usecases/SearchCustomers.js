export class SearchCustomers {
  constructor(customerRepository) {
    this.customerRepository = customerRepository;
  }

  execute(query) {
    return this.customerRepository.search(query);
  }
}
