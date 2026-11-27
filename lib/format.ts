export type TicketStatus = 'received' | 'in_progress' | 'done';
export type TicketSource = 'self' | 'assisted';

const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  received: 'Diterima',
  in_progress: 'Diproses',
  done: 'Selesai',
};

const TICKET_STATUS_BADGE_CLASSES: Record<TicketStatus, string> = {
  received: 'border-amber-300 bg-amber-100 text-amber-950',
  in_progress: 'border-sky-300 bg-sky-100 text-sky-950',
  done: 'border-emerald-300 bg-emerald-100 text-emerald-950',
};

const TICKET_SOURCE_LABELS: Record<TicketSource, string> = {
  self: 'Warga',
  assisted: 'Diinput pengurus',
};

const TICKET_SOURCE_BADGE_CLASSES: Record<TicketSource, string> = {
  self: 'border-slate-300 bg-slate-100 text-slate-800',
  assisted: 'border-violet-300 bg-violet-100 text-violet-950',
};

const jakartaDateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function isTicketStatus(value: string): value is TicketStatus {
  return value === 'received' || value === 'in_progress' || value === 'done';
}

export function getTicketStatusLabel(status: string): string {
  return isTicketStatus(status) ? TICKET_STATUS_LABELS[status] : status;
}

export function getTicketStatusBadgeClass(status: string): string {
  return isTicketStatus(status)
    ? TICKET_STATUS_BADGE_CLASSES[status]
    : 'border-slate-300 bg-slate-100 text-slate-900';
}

export function isTicketSource(value: string): value is TicketSource {
  return value === 'self' || value === 'assisted';
}

export function getTicketSourceLabel(source: string): string {
  return isTicketSource(source) ? TICKET_SOURCE_LABELS[source] : source;
}

export function getTicketSourceBadgeClass(source: string): string {
  return isTicketSource(source)
    ? TICKET_SOURCE_BADGE_CLASSES[source]
    : 'border-slate-300 bg-slate-100 text-slate-800';
}

/**
 * Normalizes an Indonesian phone number into a WhatsApp wa.me link.
 * Returns null if the input contains too few digits.
 */
export function buildWhatsAppUrl(
  phone: string | null | undefined,
  text?: string,
): string | null {
  if (!phone) {
    return null;
  }

  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`;
  }

  if (digits.length < 8) {
    return null;
  }

  const baseUrl = `https://wa.me/${digits}`;
  if (!text) {
    return baseUrl;
  }

  return `${baseUrl}?text=${encodeURIComponent(text)}`;
}

/**
 * Formats an ISO timestamp string in Asia/Jakarta (WIB) for Indonesian users (I17).
 */
export function formatDateTimeWIB(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return `${jakartaDateTimeFormatter.format(date)} WIB`;
}
