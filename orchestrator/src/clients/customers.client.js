import axios from 'axios';

const customersApi = axios.create({
  baseURL: process.env.CUSTOMERS_API_BASE,
  timeout: 5000
});

export const getCustomerById = async (customerId, correlationId) => {
  if (!process.env.CUSTOMERS_API_BASE) {
    throw new Error('CUSTOMERS_API_BASE is not defined');
  }

  if (!process.env.CUSTOMERS_SERVICE_TOKEN) {
    throw new Error('CUSTOMERS_SERVICE_TOKEN is not defined');
  }

  const response = await customersApi.get(
    `/internal/customers/${customerId}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.CUSTOMERS_SERVICE_TOKEN}`,
        'X-Correlation-Id': correlationId
      }
    }
  );

  return response.data;
};
