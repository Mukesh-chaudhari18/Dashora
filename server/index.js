import { createApp } from './app.js';

const port = Number(process.env.PORT || 3001);
const app = createApp();
const server = app.listen(port, '127.0.0.1', () => {
  console.log(`DASHORA API ready at http://127.0.0.1:${port}`);
});

function shutdown() {
  server.close(() => {
    app.locals.closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
