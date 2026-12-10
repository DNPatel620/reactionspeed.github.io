const express = require('express');
const path = require('node:path');
const { router: resultsRouter } = require('./routes/results');

const app = express();
app.disable('x-powered-by');

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use(express.json({ limit: '8kb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', resultsRouter);

// Additional API routers belong above the API not-found handler.
app.use('/api', (req, res) => {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: 'API route not found.' }
  });
});

// A temporary deployment check, leaving Member C's index.html untouched.
// Once Member C adds public/index.html, it becomes the home page automatically.
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'), (error) => {
    if (!error) return;
    if (error.code === 'ENOENT') {
      return res.sendFile(path.join(__dirname, 'public', 'deployment.html'));
    }
    if (!res.headersSent) res.status(500).send('Unable to load the page.');
  });
});

app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res) => {
  res.status(404).type('text').send('Page not found.');
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body exceeds 8 KB.' }
    });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' }
    });
  }
  res.status(500).json({
    error: { code: 'SERVER_ERROR', message: 'Something went wrong. Please try again.' }
  });
});

// Export for Vercel; listen only when started directly for local development.
module.exports = app;
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Brain Challenge listening on port ${port}`));
}
