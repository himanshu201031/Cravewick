/**
 * Order and table-request delivery channel.
 *
 * WhatsApp is the primary channel: the guest's own WhatsApp opens with a
 * ready message to the restaurant number, and the guest presses Send.
 * Email is an optional copy sent through Web3Forms when VITE_WEB3FORMS_KEY
 * is set at build time.
 */

/** Restaurant WhatsApp number in international format: India (+91) 70757 85440. */
export const WHATSAPP_NUMBER = '917075785440';

/** Phone number shown to guests for calls. */
export const RESTAURANT_PHONE_DISPLAY = '+91 70757 85440';

/** Sender name for the email copy. */
const SENDER_NAME = 'Cravewick Orders';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

const WEB3FORMS_KEY = String(import.meta.env.VITE_WEB3FORMS_KEY ?? '').trim();

const PHONE_PATTERN = /^[0-9+\s()-]{7,18}$/;

export function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(value.trim());
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Send an email copy of the request through Web3Forms. This never blocks the
 * guest: a missing key or a network error is ignored because WhatsApp is the
 * primary channel.
 */
export async function sendEmailCopy(subject: string, message: string): Promise<boolean> {
  if (!WEB3FORMS_KEY) return false;
  try {
    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject,
        from_name: SENDER_NAME,
        message,
        botcheck: false,
      }),
      keepalive: true,
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface ReservationMessageInput {
  code: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  area: string;
  unitLabel: string;
  unitFeature: string;
  tableCount: number;
  notes: string;
}

export function buildReservationMessage(input: ReservationMessageInput): string {
  const lines = [
    'Table request — Cravewick',
    `Ref: ${input.code}`,
    `Name: ${input.name}`,
    `Phone: ${input.phone}`,
    `Date: ${input.date}`,
    `Time: ${input.time}`,
    `Guests: ${input.guests}`,
    `Area: ${input.area}`,
    `Table: ${input.unitLabel} (${input.unitFeature})${
      input.tableCount > 1 ? ` × ${input.tableCount} tables` : ''
    }`,
  ];
  const notes = input.notes.trim();
  if (notes) lines.push(`Notes: ${notes}`);
  lines.push('', 'Please confirm availability. This message was sent from the Cravewick website.');
  return lines.join('\n');
}

export interface ContactMessageInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export function buildContactMessage(input: ContactMessageInput): string {
  return [
    'Contact enquiry — Cravewick',
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Topic: ${input.topic}`,
    '',
    input.message,
    '',
    'Sent from the Cravewick website.',
  ].join('\n');
}

export interface OrderMessageItem {
  name: string;
  quantity: number;
  spice: string;
  lineTotal: string;
}

export interface OrderMessageInput {
  ref: string;
  name: string;
  phone: string;
  fulfillment: 'dinein' | 'pickup' | 'delivery';
  tableLabel?: string;
  tableArea?: string;
  tableFeature?: string;
  address: string;
  notes: string;
  items: OrderMessageItem[];
  subtotal: string;
  discount: string;
  promoApplied: boolean;
  deliveryFee: string;
  tax: string;
  total: string;
}

export function buildOrderMessage(input: OrderMessageInput): string {
  const typeLabel =
    input.fulfillment === 'delivery'
      ? 'Delivery'
      : input.fulfillment === 'dinein'
        ? 'Dine-in'
        : 'Pickup (25 min)';
  const lines = [
    'Order — Cravewick',
    `Ref: ${input.ref}`,
    `Type: ${typeLabel}`,
    `Name: ${input.name}`,
    `Phone: ${input.phone}`,
  ];
  if (input.fulfillment === 'dinein' && input.tableLabel) {
    lines.push(
      `Table: ${input.tableLabel}` +
        (input.tableArea ? ` — ${input.tableArea}` : '') +
        (input.tableFeature ? ` (${input.tableFeature})` : '')
    );
  }
  if (input.fulfillment === 'delivery') lines.push(`Address: ${input.address}`);
  lines.push('', 'Items:');
  for (const item of input.items) {
    lines.push(
      `- ${item.quantity} × ${item.name} (${item.spice}) — ${item.lineTotal}`
    );
  }
  lines.push('', `Subtotal: ${input.subtotal}`);
  if (input.promoApplied) lines.push(`ROYAL15 (15% off): -${input.discount}`);
  if (input.fulfillment === 'delivery') lines.push(`Delivery fee: ${input.deliveryFee}`);
  lines.push(`GST (5%): ${input.tax}`, `Total: ${input.total}`);
  const notes = input.notes.trim();
  if (notes) lines.push('', `Notes: ${notes}`);
  lines.push('', 'Please confirm this order on WhatsApp. This message was sent from the Cravewick website.');
  return lines.join('\n');
}
