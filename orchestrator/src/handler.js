import { getCustomerById } from "./clients/customers.client.js";
import { createOrder, confirmOrder } from "./clients/orders.client.js";
import { success, error } from "./utils/response.js";

export async function createAndConfirmOrder(event) {
  let body;
  try { body = JSON.parse(event.body); } 
  catch { return error(400, 'Invalid JSON body'); }

  const { customer_id, items, idempotency_key, correlation_id } = body;
  const correlationId = correlation_id ?? crypto.randomUUID();

  if (!customer_id || !items?.length || !idempotency_key) {
    return error(400, 'Missing required fields', correlationId);
  }

  try {
    const customer = await getCustomerById(customer_id, correlationId);
    console.log('GET CUSTOMER ID:', customer);

    const orderDraft = await createOrder({ customer_id, items }, correlationId);
    console.log('CREATE ORDER RESPONSE:', orderDraft, orderDraft.id, idempotency_key, correlationId);

    const confirmedOrder = await confirmOrder(orderDraft.id, idempotency_key, correlationId);
    console.log('CONFIRMED ORDER RESPONSE:', confirmedOrder);

    return success(201, {
      success: true,
      correlationId,
      data: {
        customer,
        order: confirmedOrder
      }
    });

  } catch (err) {
    console.error(err);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || err.message || 'Internal server error';
    return error(status, message, correlationId);
  }
}

