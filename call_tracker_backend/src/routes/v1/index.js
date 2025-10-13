import express from 'express';
import docsRoute from './docs.route.js';
import config from '../../config/config.js';

import fileRoute from './file.route.js';
import userRoute from './user.route.js';
import authRoute from './auth.route.js';
import activityLogRoute from './activityLog.route.js';
import leadStatusRoute from './leadStatus.route.js';
import leadRoute from './lead.route.js';
import taskRoute from './task.route.js';
import websocketRoute from './websocket.route.js';
import healthRoute from './health.route.js';

const router = express.Router();

const defaultRoutes = [
  {
    path: '/auth',
    route: authRoute,
  },
  {
    path: '/files',
    route: fileRoute,
  },
  {
    path: '/users',
    route: userRoute,
  },
  {
    path: '/activity-logs',
    route: activityLogRoute,
  },
  {
    path: '/lead-status',
    route: leadStatusRoute,
  },
  {
    path: '/leads',
    route: leadRoute,
  },
  {
    path: '/tasks',
    route: taskRoute,
  },
  {
    path: '/websocket',
    route: websocketRoute,
  },
  {
    path: '/health',
    route: healthRoute,
  },
];

const devRoutes = [
  // routes available only in development mode
  {
    path: '/docs',
    route: docsRoute,
  },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

/* istanbul ignore next */
if (config.env === 'development') {
  devRoutes.forEach((route) => {
    router.use(route.path, route.route);
  });
}

export default router;
