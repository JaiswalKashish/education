import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import { api } from './routes/api.js';
import { store } from './db/store.js';

const app = express();
app.use(cors());
app.use(express.json());

await store.seed();

cron.schedule('*/10 * * * *', () => {
  const delayed = store.complaints.filter(c => c.status !== 'Resolved' && (Date.now() - new Date(c.createdAt).getTime()) / 36e5 > c.slaHours);
  if (delayed.length) {
    store.announcements = [{ id: `AL-${Date.now()}`, text: `${delayed.length} complaints have crossed SLA`, level: 'warning' }, ...store.announcements].slice(0, 10);
  }
});

app.get('/health', (_req, res) => res.json({ ok: true, db: process.env.DATABASE_URL ? 'postgres-configured-fallback-active' : 'in-memory' }));
app.use('/api', api);

const port = Number(process.env.PORT || 4000);
app.listen(port, '0.0.0.0', () => console.log(`Gram Seva backend running on ${port}`));
