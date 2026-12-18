export const formatNaira = (amount: number | string | undefined): string => {
  const num = Math.round(Number(amount) || 0);
  return `₦${num.toLocaleString('en-NG')}`;
};

export const formatDuration = (totalSec: number): string => {
  const s = Math.max(0, Math.round(totalSec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** "Just now", "5 mins ago", "3 hours ago", "Yesterday", "4 days ago" */
export function timeAgo(iso: string, now = Date.now()): string {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min} min${min === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

/** "Closes in 2h 15m", "Closes in 12m", "Closed" */
export function closesIn(iso: string, now = Date.now()): { label: string; closed: boolean; urgent: boolean } {
  const diff = new Date(iso).getTime() - now;
  if (diff <= 0) return { label: 'Closed', closed: true, urgent: false };
  const totalMin = Math.ceil(diff / 60_000);
  const days = Math.floor(totalMin / 1440);
  const hrs = Math.floor((totalMin % 1440) / 60);
  const mins = totalMin % 60;
  let label: string;
  if (days > 0) label = `Closes in ${days}d ${hrs}h`;
  else if (hrs > 0) label = `Closes in ${hrs}h ${mins}m`;
  else label = `Closes in ${mins}m`;
  return { label, closed: false, urgent: totalMin <= 120 };
}

export function formatClock(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit'
  });
}
