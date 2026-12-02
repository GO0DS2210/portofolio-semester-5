import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 3001);
const app = createApp();

app.listen(PORT, '127.0.0.1', () => {
  console.log(`KP Launchpad & StokCerdas API running at http://127.0.0.1:${PORT}`);
});
