export type TicketStatus = 'received' | 'in_progress' | 'done';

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
