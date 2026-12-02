import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const app = createApp();

app.listen(PORT, HOST, () => {
  console.log(`KP Launchpad & StokCerdas API running at http://${HOST}:${PORT}`);
});
