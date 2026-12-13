import type { Request, Response } from 'express';
import { handleMediaStatus } from '../server/apiRouter';

export default function handler(req: Request, res: Response) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }
  return handleMediaStatus(req, res);
}
