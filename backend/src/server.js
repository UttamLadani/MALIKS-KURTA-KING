
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setServers } from 'node:dns';

dotenv.config({
  path: path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../.env'
  ),
});

// Use Cloudflare DNS for Node.js
setServers(['1.1.1.1']);

const { default: app } = await import('./app.js');
const { connectDatabase } = await import('./config/database.js');

const port = Number(process.env.PORT) || 4000;

try {
  await connectDatabase();

  app.listen(port, '0.0.0.0', () => {
    console.log(`Malik's Kurta King API listening on port ${port}.`);
  });
} catch (error) {
  console.error('Unable to connect to MongoDB:', error.message);
  process.exitCode = 1;
}
