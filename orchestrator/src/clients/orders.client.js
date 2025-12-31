import axios from 'axios';

const getBase = () => {
  if (!process.env.ORDERS_API_BASE) throw new Error('ORDERS_API_BASE not defined');
  return process.env.ORDERS_API_BASE;
};

export const createOrder = async (payload, correlationId) => {
  const res = await axios.post(`${getBase()}/orders`, payload, {
    headers: { 'X-Correlation-Id': correlationId }
  });
  return res.data;
};

export const confirmOrder = async (orderId, idempotencyKey, correlationId) => {
  if (!orderId) throw new Error('orderId is required');

  const res = await axios.post(`${getBase()}/orders/${orderId}/confirm`, {}, {
    headers: {
      'X-Idempotency-Key': idempotencyKey,
      'X-Correlation-Id': correlationId
    }
  });
  console.log("AQIUI")
  return res.data;
};
