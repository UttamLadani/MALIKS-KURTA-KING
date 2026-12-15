import { createOrder, listCustomerOrders } from '../services/orderService.js';

function handleExpectedError(error, res, next) {
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ error: error.message });
  }
  return next(error);
}

export async function placeOrder(req, res, next) {
  try {
    const order = await createOrder({
      userId: req.user.user_id,
      items: req.body?.items,
      shippingAddress: req.body?.shippingAddress,
    });
    return res.status(201).json({ order });
  } catch (error) {
    return handleExpectedError(error, res, next);
  }
}

export async function getCustomerOrders(req, res, next) {
  try {
    const orders = await listCustomerOrders(req.user.user_id);
    return res.status(200).json({ orders });
  } catch (error) {
    return handleExpectedError(error, res, next);
  }
}
