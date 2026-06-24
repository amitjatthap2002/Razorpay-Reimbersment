#!/usr/bin/env node
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { initializeDatabase } = require('./src/config/database');
const routes = require('./src/routes');

const app = express();
const port = process.env.PORT || 7002;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use(routes);

app.use((err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ status: 'error', message: err.message || 'Unexpected error' });
});

(async () => {
  await initializeDatabase();
  app.listen(port, () => {
    console.log(`Backend listening on port ${port}`);
  });
})();
