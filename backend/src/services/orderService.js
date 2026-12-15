import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { products } from '../../../shared/products.js';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../../../shared/storePolicy.js';
import Order from '../models/Order.js';

const productById = new Map(products.map((product) => [product.id, product]));

function invalidRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function validateAddress(address) {
  if (!address || typeof address !== 'object' || Array.isArray(address)) {
    throw invalidRequest('Enter a complete delivery address.');
  }

  const fields = ['name', 'line1', 'city', 'state', 'postalCode', 'phone'];
  const normalized = {};
  for (const field of fields) {
    const value = typeof address[field] === 'string' ? address[field].trim() : '';
    const maxLength = field === 'line1' ? 160 : 80;
    if (!value || value.length > maxLength) {
      throw invalidRequest(`Enter a valid ${field === 'line1' ? 'street address' : field}.`);
    }
    normalized[field] = value;
  }

  const line2 = typeof address.line2 === 'string' ? address.line2.trim() : '';
  if (line2.length > 160) throw invalidRequest('The second address line is too long.');
  if (!/^[1-9][0-9]{5}$/.test(normalized.postalCode)) {
    throw invalidRequest('Enter a valid 6-digit Indian PIN code.');
  }
  if (!/^\+?[0-9\s()-]{8,20}$/.test(normalized.phone)) {
    throw invalidRequest('Enter a valid phone number.');
  }

  return { ...normalized, line2 };
}

export async function createOrder({ userId, items, shippingAddress }) {
  if (!mongoose.isValidObjectId(userId)) {
    const error = new Error('Your customer session is invalid. Please sign in again.');
    error.status = 401;
    throw error;
  }
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) {
    throw invalidRequest('Your bag must contain between 1 and 20 different items.');
  }

  const orderItems = items.map((item) => {
    const product = productById.get(item?.productId);
    if (!product) throw invalidRequest('One of the products is no longer available.');
    if (!product.sizes.includes(item.size)) {
      throw invalidRequest(`Choose a valid size for ${product.name}.`);
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) {
      throw invalidRequest('Each product quantity must be between 1 and 10.');
    }
    return {
      productId: product.id,
      name: product.name,
      size: item.size,
      quantity: item.quantity,
      unitPrice: product.price,
    };
  });

  const normalizedAddress = validateAddress(shippingAddress);
  const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

  return Order.create({
    user: userId,
    orderNumber: `MKK-${randomBytes(4).toString('hex').toUpperCase()}`,
    items: orderItems,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    status: 'confirmed',
    shippingAddress: normalizedAddress,
  });
}

export async function listCustomerOrders(userId) {
  if (!mongoose.isValidObjectId(userId)) {
    const error = new Error('Your customer session is invalid. Please sign in again.');
    error.status = 401;
    throw error;
  }
  return Order.find({ user: userId }).sort({ createdAt: -1 }).limit(50);
}
