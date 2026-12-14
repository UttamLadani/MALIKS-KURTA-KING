import jwt from 'jsonwebtoken';

export function authJwtGuard(req, res, next) {
  const authorization = req.get('authorization');
  const [scheme, token, extra] = authorization?.split(' ') || [];

  if (scheme !== 'Bearer' || !token || extra) {
    return res.status(401).json({ error: 'A valid bearer token is required.' });
  }

  try {
    const unverifiedPayload = jwt.decode(token);
    if (typeof unverifiedPayload !== 'object' || !unverifiedPayload?.sub || !unverifiedPayload?.role) {
      return res.status(401).json({ error: 'Invalid authentication token.' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: 'Authentication is not configured.' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof payload !== 'object' || !payload.sub || !payload.role) {
      return res.status(401).json({ error: 'Invalid authentication token.' });
    }
    req.user = { user_id: payload.sub, role: payload.role };
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
    return next(error);
  }
}
