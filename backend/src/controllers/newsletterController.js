import NewsletterSubscriber from '../models/NewsletterSubscriber.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function subscribeToNewsletter(req, res, next) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !emailPattern.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }

  try {
    await NewsletterSubscriber.create({ email });
    return res.status(201).json({ message: 'Thanks! Your email has been added to our newsletter list.' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(200).json({ message: 'This email is already subscribed to our newsletter.' });
    }
    return next(error);
  }
}
