import { login, register } from '../services/authService.js';

function handleExpectedError(error, res, next) {
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ error: error.message });
  }
  return next(error);
}

export async function registerUser(req, res, next) {
  try {
    const result = await register(req.body || {});
    return res.status(201).json(result);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    return handleExpectedError(error, res, next);
  }
}

export async function loginUser(req, res, next) {
  try {
    return res.status(200).json(await login(req.body || {}));
  } catch (error) {
    return handleExpectedError(error, res, next);
  }
}
