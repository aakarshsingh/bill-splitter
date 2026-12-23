require('dotenv').config({ path: __dirname + '/.env' });
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const parseRoute = require('./routes/parse');
const peopleRoute = require('./routes/people');
const { requirePassword } = require('./auth');

const app = express();
const PORT = process.env.PORT || 3001;

// Ensure data directory and people list exist
const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const peopleFile = path.join(dataDir, 'people.json');
if (!fs.existsSync(peopleFile)) fs.writeFileSync(peopleFile, '[]');

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use(requirePassword(process.env.APP_PASSWORD));
app.use(cors());
app.use(express.json({ limit: '50mb' }));
// Express 5 leaves req.body undefined when no body is sent; routes destructure it
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

app.use('/api/parse', parseRoute);
app.use('/api/people', peopleRoute);

// Serve React build in production
const clientBuild = path.join(__dirname, '..', 'client', 'build');
app.use(express.static(clientBuild));
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(clientBuild, 'index.html'));
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

// Railway sends SIGTERM when a new deployment replaces this one. Finish any
// in-flight requests and exit 0, or it reports the old deployment as crashed.
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
