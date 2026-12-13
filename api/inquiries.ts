import type { Request, Response } from 'express';
import { handleCreateInquiry } from '../server/apiRouter';

export default function handler(req: Request, res: Response) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }
  return handleCreateInquiry(req, res);
}
