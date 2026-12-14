const GREGORIAN = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const GREGORIAN_SHORT = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const HIJRI = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatGregorian(date = new Date()): string {
  return GREGORIAN.format(date);
}

export function formatGregorianShort(date = new Date()): string {
  return GREGORIAN_SHORT.format(date);
}

export function formatHijri(date = new Date()): string {
  return HIJRI.format(date)
    .replace(/\s?(AH|H)$/i, "")
    .trim();
}

export function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 4) return "Selamat malam";
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export function relativeTime(timestamp: number): string {
  if (!timestamp) return "belum pernah";
  const diff = Date.now() - timestamp;
  const minutes = Math.round(diff / 60_000);
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return formatGregorianShort(new Date(timestamp));
}
