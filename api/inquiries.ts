import { ApiRequest, ApiResponse, handleCreateInquiry } from '../server/apiHandlers.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
    }
    return await handleCreateInquiry(req, res);
  } catch (error) {
    console.error('[/api/inquiries] Uncaught error:', error);
    return res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: error instanceof Error ? error.message : 'Unexpected server error.',
    });
  }
}
