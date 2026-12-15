export async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  if (token) headers.set('authorization', `Bearer ${token}`);

  let response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new Error('We could not reach the store. Check your connection and try again.');
  }

  const responseText = await response.text();
  let result = {};
  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      if (response.status >= 500) {
        throw new Error('The store API is unavailable. Run npm run dev and check your MongoDB connection.');
      }
      throw new Error('The store returned an unexpected response. Please try again.');
    }
  }
  if (!response.ok) {
    if (response.status >= 500 && !result.error) {
      throw new Error('The store API is unavailable. Run npm run dev and check your MongoDB connection.');
    }
    throw new Error(result.error || `The request failed (${response.status}). Please try again.`);
  }
  return result;
}
