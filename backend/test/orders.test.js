import assert from 'node:assert/strict';
import { test } from 'node:test';
import mongoose from 'mongoose';
import Order from '../src/models/Order.js';
import { createOrder } from '../src/services/orderService.js';

const validAddress = {
  name: 'Test Customer',
  line1: '12 Market Road',
  line2: '',
  city: 'Ahmedabad',
  state: 'Gujarat',
  postalCode: '380001',
  phone: '+91 98765 43210',
};

test('order creation uses server catalog prices and applies shipping threshold', async (context) => {
  const originalCreate = Order.create;
  const userId = new mongoose.Types.ObjectId().toString();
  let savedOrder;
  context.after(() => { Order.create = originalCreate; });
  Order.create = async (attributes) => {
    savedOrder = attributes;
    return attributes;
  };

  const order = await createOrder({
    userId,
    items: [{ productId: 'safiya-kurta', size: 'M', quantity: 2, unitPrice: 1 }],
    shippingAddress: validAddress,
  });

  assert.equal(order.subtotal, 4980);
  assert.equal(order.shippingFee, 0);
  assert.equal(order.total, 4980);
  assert.equal(order.items[0].unitPrice, 2490);
  assert.equal(order.items[0].name, 'Safiya Embroidered Kurta');
  assert.equal(order.paymentMethod, 'cod');
  assert.equal(savedOrder.user, userId);
  assert.match(order.orderNumber, /^MKK-[A-F0-9]{8}$/);

  const smallOrder = await createOrder({
    userId,
    items: [{ productId: 'safiya-kurta', size: 'M', quantity: 1 }],
    shippingAddress: validAddress,
  });
  assert.equal(smallOrder.shippingFee, 99);
  assert.equal(smallOrder.total, 2589);
});

test('order creation rejects unknown products, unsupported sizes and invalid addresses', async () => {
  const userId = new mongoose.Types.ObjectId().toString();
  const base = { userId, shippingAddress: validAddress };

  await assert.rejects(
    createOrder({ ...base, items: [{ productId: 'not-a-product', size: 'M', quantity: 1 }] }),
    { status: 400, message: 'One of the products is no longer available.' },
  );
  await assert.rejects(
    createOrder({ ...base, items: [{ productId: 'safiya-kurta', size: 'XXXL', quantity: 1 }] }),
    { status: 400, message: 'Choose a valid size for Safiya Embroidered Kurta.' },
  );
  await assert.rejects(
    createOrder({ ...base, items: [{ productId: 'safiya-kurta', size: 'M', quantity: 11 }] }),
    { status: 400, message: 'Each product quantity must be between 1 and 10.' },
  );
  await assert.rejects(
    createOrder({
      ...base,
      items: [{ productId: 'safiya-kurta', size: 'M', quantity: 1 }],
      shippingAddress: { ...validAddress, postalCode: 'bad' },
    }),
    { status: 400, message: 'Enter a valid 6-digit Indian PIN code.' },
  );
});
