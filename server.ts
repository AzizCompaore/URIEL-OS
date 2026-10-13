import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const portArgIndex = process.argv.indexOf('--port');
const portFromArgs = portArgIndex >= 0 ? Number(process.argv[portArgIndex + 1]) : undefined;
const PORT = portFromArgs || (process.env.APP_PORT ? Number(process.env.APP_PORT) : 3000);

app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    system: 'URIEL OS — Frontend Server',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`URIEL OS Frontend Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(error => {
  console.error('Unable to start URIEL OS frontend server:', error);
  process.exitCode = 1;
});
