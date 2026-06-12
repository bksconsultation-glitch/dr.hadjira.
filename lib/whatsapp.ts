// ============================================================
// WhatsApp Cloud API helper
// Sends appointment reminders via Meta's WhatsApp Business API
// ============================================================

const WHATSAPP_API_VERSION = 'v20.0';

interface SendTextMessageParams {
  to: string; // phone number in international format, e.g. 213555123456
  body: string;
}

/**
 * Formats an Algerian local number (0XXXXXXXXX) into international
 * format required by WhatsApp (213XXXXXXXXX), without the '+'.
 */
export function toInternationalDZ(phone: string): string {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+')) return cleaned.slice(1);
  if (cleaned.startsWith('00')) return cleaned.slice(2);
  if (cleaned.startsWith('213')) return cleaned;
  if (cleaned.startsWith('0')) return '213' + cleaned.slice(1);
  return cleaned;
}

/**
 * Sends a free-form text message via WhatsApp Cloud API.
 * NOTE: Free-form messages can only be sent within a 24h customer
 * service window. For proactive reminders (outside that window),
 * use sendTemplateMessage with an approved template instead.
 */
export async function sendTextMessage({ to, body }: SendTextMessageParams) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

  const res = await fetch(
    `https://graph.facebook.com/${WHATSAPP_API_VERSION}/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toInternationalDZ(to),
        type: 'text',
        text: { body, preview_url: false },
      }),
    }
  );

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || 'WhatsApp API error');
  }
  return data; // contains messages[0].id
}

/**
 * Sends a pre-approved WhatsApp template message (required for
 * proactive notifications like appointment reminders).
 *
 * Create these templates in Meta Business Manager > WhatsApp Manager
 * > Message Templates, with the Arabic body below, and parameters
 * for {{1}} = name, {{2}} = time.
 *
 * Template body (Arabic, to submit for approval):
 * "السلام عليكم {{1}}، نذكركم أن لديكم موعداً في عيادة الدكتورة هني
 *  هجرية غداً على الساعة {{2}}. يرجى تأكيد الحضور أو إبلاغنا في حال
 *  تغيير الموعد. شكراً لكم."
 */
export async function sendTemplateMessage(params: {
  to: string;
  templateName: string;
  languageCode?: string; // default 'ar'
  bodyParams: string[]; // e.g. [patientName, appointmentTime]
}) {
  const { to, templateName, languageCode = 'ar', bodyParams } = params;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

  const res = await fetch(
    `https://graph.facebook.com/${WHATSAPP_API_VERSION}/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toInternationalDZ(to),
        type: 'template',
        template: {
          name: templateName,
          language: { code: languageCode },
          components: [
            {
              type: 'body',
              parameters: bodyParams.map((text) => ({ type: 'text', text })),
            },
          ],
        },
      }),
    }
  );

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || 'WhatsApp API error');
  }
  return data;
}

/**
 * Builds the reminder message body (used for display / logging,
 * and for free-form sends within the support window).
 */
export function buildReminderMessage(name: string, time: string): string {
  return `السلام عليكم ${name}

نذكركم أن لديكم موعداً في عيادة الدكتورة هني هجرية غداً على الساعة ${time}.

يرجى تأكيد الحضور أو إبلاغنا في حال تغيير الموعد.

شكراً لكم.`;
}

/**
 * Generates a wa.me deep link for manual/one-click sending from the UI
 * (useful as a fallback when Cloud API templates aren't yet approved).
 */
export function buildWhatsAppLink(phone: string, message: string): string {
  const intlPhone = toInternationalDZ(phone);
  return `https://wa.me/${intlPhone}?text=${encodeURIComponent(message)}`;
}
