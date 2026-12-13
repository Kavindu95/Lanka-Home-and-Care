import express, { Router } from 'express';
import {
  handleAvailability,
  handleCreateInquiry,
  handleHealth,
  handleMediaStatus,
} from './apiHandlers.js';

export { handleAvailability, handleCreateInquiry, handleHealth, handleMediaStatus };

export function createApiRouter(): Router {
  const router = Router();
  router.use(express.json({ limit: '64kb' }));
  router.get('/health', handleHealth);
  router.get('/media-status', handleMediaStatus);
  router.get('/availability', handleAvailability);
  router.post('/inquiries', handleCreateInquiry);
  return router;
}
