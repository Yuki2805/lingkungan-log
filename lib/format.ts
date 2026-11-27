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

const jakartaIsoDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const jakartaActivityDateFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const jakartaMonthYearFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  month: 'long',
  year: 'numeric',
});

/**
 * Returns today's calendar date (YYYY-MM-DD) in Asia/Jakarta (I17).
 */
export function getCurrentDateJakarta(): string {
  return jakartaIsoDateFormatter.format(new Date());
}

/**
 * Returns the current month (YYYY-MM) in Asia/Jakarta (I17).
 */
export function getCurrentMonthJakarta(): string {
  return getCurrentDateJakarta().slice(0, 7);
}

/**
 * Computes pure YYYY-MM-DD date bounds (`startDate` inclusive, `nextMonthStartDate` exclusive)
 * for a `YYYY-MM` string without UTC Date shifting.
 */
export function getMonthDateBounds(
  month: string,
): { startDate: string; nextMonthStartDate: string } | null {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month.trim());
  if (!match) {
    return null;
  }

  const year = Number.parseInt(match[1], 10);
  const monthNum = Number.parseInt(match[2], 10);
  const nextYear = monthNum === 12 ? year + 1 : year;
  const nextMonth = monthNum === 12 ? 1 : monthNum + 1;

  return {
    startDate: `${year}-${String(monthNum).padStart(2, '0')}-01`,
    nextMonthStartDate: `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`,
  };
}

/**
 * Formats a `YYYY-MM-DD` date column in Indonesian (`Senin, 2 November 2026`).
 */
export function formatActivityDateID(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    return dateStr || '-';
  }

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  // Noon UTC stays on the same calendar day in Asia/Jakarta (+07:00).
  const utcMidday = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

  return jakartaActivityDateFormatter.format(utcMidday);
}

/**
 * Formats a `YYYY-MM` month string in Indonesian (`November 2026`).
 */
export function formatMonthYearID(monthStr: string): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(monthStr.trim());
  if (!match) {
    return monthStr || '-';
  }

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const utcMidMonth = new Date(Date.UTC(year, month - 1, 15, 12, 0, 0));

  return jakartaMonthYearFormatter.format(utcMidMonth);
}

function trimPostgresTime(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const match = /^(\d{2}:\d{2})/.exec(value.trim());
  return match ? match[1] : null;
}

/**
 * Formats optional Postgres `time` values (`HH:MM:SS`) into `HH:MM–HH:MM WIB`.
 */
export function formatActivityTimeRange(
  startTime: string | null | undefined,
  endTime: string | null | undefined,
): string | null {
  const start = trimPostgresTime(startTime);
  const end = trimPostgresTime(endTime);

  if (start && end) {
    return `${start}–${end} WIB`;
  }
  if (start) {
    return `Mulai ${start} WIB`;
  }
  if (end) {
    return `Selesai ${end} WIB`;
  }
  return null;
}
