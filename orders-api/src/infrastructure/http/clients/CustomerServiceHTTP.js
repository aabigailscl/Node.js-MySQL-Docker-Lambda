import axios from 'axios';

export class CustomerServiceHTTP {
  async validateCustomer(customerId) {
    try {
      await axios.get(
        `${process.env.CUSTOMERS_BASE_URL}/internal/customers/${customerId}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.SERVICE_TOKEN}`
          }
        }
      );
    } catch (err) {
      throw new Error('Customer not found or unauthorized');
    }
  }
}
