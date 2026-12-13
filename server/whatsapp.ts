export interface WhatsAppNotificationPayload {
  referenceId: string;
  customerName: string;
  phone: string;
  language: 'en' | 'si';
  serviceType: 'property_watch' | 'physiotherapy';
  packageName: string;
  location: string;
  preferredDate: string;
  preferredTime?: string | null;
}

export interface WhatsAppDispatchResult {
  configured: boolean;
  sent: boolean;
  reason?: string;
}

export function isWhatsAppCloudConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() &&
      process.env.WHATSAPP_ACCESS_TOKEN?.trim() &&
      process.env.WHATSAPP_BUSINESS_NOTIFY_NUMBER?.trim()
  );
}

/**
 * Official WhatsApp Business Cloud API integration.
 * Never fabricates delivery when credentials are absent.
 */
export async function sendBookingWhatsAppNotification(
  payload: WhatsAppNotificationPayload
): Promise<WhatsAppDispatchResult> {
  if (!isWhatsAppCloudConfigured()) {
    return {
      configured: false,
      sent: false,
      reason: 'WhatsApp Business Cloud API credentials are not configured.',
    };
  }

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN!.trim();
  const recipient = process.env.WHATSAPP_BUSINESS_NOTIFY_NUMBER!.trim().replace(/\D/g, '');

  const summaryLines = [
    `New Lanka Home & Care Booking Request (${payload.referenceId})`,
    `Service: ${payload.serviceType === 'property_watch' ? 'Property Watch' : 'Physiotherapy for Elders'}`,
    `Package: ${payload.packageName}`,
    `Customer: ${payload.customerName}`,
    `Phone: ${payload.phone}`,
    `Language: ${payload.language === 'si' ? 'Sinhala' : 'English'}`,
    `Location: ${payload.location}`,
    `Preferred Date: ${payload.preferredDate}`,
    payload.preferredTime ? `Requested Time: ${payload.preferredTime} (60 min, Pending Confirmation)` : null,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: recipient,
          type: 'text',
          text: {
            preview_url: false,
            body: summaryLines,
          },
        }),
      }
    );

    if (!response.ok) {
      return {
        configured: true,
        sent: false,
        reason: `WhatsApp Cloud API returned HTTP ${response.status}.`,
      };
    }

    return {
      configured: true,
      sent: true,
    };
  } catch {
    return {
      configured: true,
      sent: false,
      reason: 'Network error while reaching WhatsApp Cloud API.',
    };
  }
}
