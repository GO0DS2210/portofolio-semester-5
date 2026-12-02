import { createApp } from '../server/app.js';

// Export Express app directly for Vercel Node.js 24 Serverless Functions
const app = createApp();

export default app;
