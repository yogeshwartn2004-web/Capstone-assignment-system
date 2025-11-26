// --- debug & safety additions for server.js (paste after const app = express(); and route mounts) ---

const fs = require('fs');
const path = require('path');
const cors = require('cors');

// ensure body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// ensure uploads folder exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('Created uploads directory at', uploadDir);
}

// a simple ping route for connectivity tests
app.get('/ping', (req, res) => res.send('pong'));

// helper to list routes (temporary)
function listRoutes(app) {
  if (!app._router) { console.log('DEBUG: No app._router'); return; }
  const routes = [];
  app._router.stack.forEach(mw => {
    if (mw.route) routes.push(mw.route);
    else if (mw.name === 'router' && mw.handle && mw.handle.stack) {
      mw.handle.stack.forEach(h => { if (h.route) routes.push(h.route); });
    }
  });
  console.log('DEBUG: REGISTERED ROUTES:');
  routes.forEach(r => {
    const methods = Object.keys(r.methods).join(',').toUpperCase();
    console.log(`${methods} ${r.path}`);
  });
}
setImmediate(() => listRoutes(app));

// global error handler (dev-friendly)
app.use((err, req, res, next) => {
  console.error('GLOBAL ERROR:', err && (err.stack || err.message || err));
  res.status(err?.status || 500).json({
    error: err?.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? undefined : err?.stack
  });
});

// start server (bind to all interfaces)
const port = process.env.PORT || 5000;
app.listen(port, '0.0.0.0', () => console.log(`Server listening on ${port}`));
