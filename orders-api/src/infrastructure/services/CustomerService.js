export class CustomerService {
  constructor() {
    this.baseUrl = process.env.CUSTOMERS_API_BASE;
    this.serviceToken = process.env.CUSTOMERS_SERVICE_TOKEN;
    this.timeoutMs = Number(process.env.CUSTOMERS_API_TIMEOUT_MS || 3000);

    if (!this.baseUrl || !this.serviceToken) {
      throw new Error('CustomerService env vars not configured');
    }
  }

  async validateCustomer(customerId) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(
        `${this.baseUrl}/internal/customers/${customerId}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${this.serviceToken}`,
            'Content-Type': 'application/json'
          },
          signal: controller.signal
        }
      );

      if (response.status === 404) {
        throw new Error('Customer not found');
      }

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `Customers API error (${response.status}): ${text}`
        );
      }

      return await response.json();
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Customers API timeout');
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
}
