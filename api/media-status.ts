import { ApiRequest, ApiResponse, handleMediaStatus } from '../server/apiHandlers.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
    }
    return handleMediaStatus(req, res);
  } catch (error) {
    console.error('[/api/media-status] Uncaught error:', error);
    return res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: error instanceof Error ? error.message : 'Unexpected server error.',
    });
  }
}
